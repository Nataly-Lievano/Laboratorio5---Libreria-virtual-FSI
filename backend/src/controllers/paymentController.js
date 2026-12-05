const crypto = require("crypto");
const Book = require("../models/Book");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Shipment = require("../models/Shipment");
const { createPayPalOrder, capturePayPalOrder } = require("../utils/paypal");
const { emitOrderCreated } = require("../sockets/socket");

function validateShippingAddress(addr) {
  if (!addr) return false;
  const required = ["fullName", "street", "city", "postalCode", "country"];
  return required.every((field) => addr[field] && String(addr[field]).trim());
}

async function prepareOrderItemsAndTotals(rawItems, shippingAddress) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    const err = new Error("El carrito no puede estar vacío");
    err.statusCode = 400;
    throw err;
  }

  const orderItems = [];
  let totalAmount = 0;
  let hasPhysicalItems = false;

  for (const raw of rawItems) {
    const rawQty = Number(raw.quantity);
    if (!Number.isInteger(rawQty) || rawQty < 1) {
      const err = new Error("Cantidad inválida en el carrito");
      err.statusCode = 400;
      throw err;
    }

    const book = await Book.findById(raw.bookId);
    if (!book || !book.isActive) {
      const err = new Error("Uno de los libros seleccionados ya no está disponible");
      err.statusCode = 400;
      throw err;
    }

    const qty = book.format === "electronico" ? 1 : rawQty;

    if (book.format === "fisico") {
      hasPhysicalItems = true;
      if (book.stock < qty) {
        const err = new Error(
          `Stock insuficiente para "${book.title}". Existencias: ${book.stock}`
        );
        err.statusCode = 400;
        throw err;
      }
    }

    orderItems.push({
      book: book._id,
      title: book.title,
      author: book.author,
      format: book.format,
      price: book.price,
      quantity: qty,
      ebookFile: book.format === "electronico" ? book.ebookFile : "",
    });
    totalAmount += book.price * qty;
  }

  if (hasPhysicalItems && !validateShippingAddress(shippingAddress)) {
    const err = new Error(
      "Debes ingresar una dirección de entrega completa para libros físicos"
    );
    err.statusCode = 400;
    throw err;
  }

  return {
    orderItems,
    totalAmount: Number(totalAmount.toFixed(2)),
    hasPhysicalItems,
  };
}

exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;
    const { totalAmount } = await prepareOrderItemsAndTotals(
      items,
      shippingAddress
    );

    const reference = `LY-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const paypalOrder = await createPayPalOrder(totalAmount, reference);

    res.status(201).json({
      paypalOrderId: paypalOrder.id,
      totalAmount,
      currency: "USD",
    });
  } catch (error) {
    next(error);
  }
};

exports.captureOrder = async (req, res, next) => {
  const decrementedBooks = [];
  try {
    const { paypalOrderId, items, shippingAddress } = req.body;
    if (!paypalOrderId) {
      return res.status(400).json({ message: "paypalOrderId es obligatorio" });
    }

    const existingPayment = await Payment.findOne({ paypalOrderId });
    if (existingPayment) {
      const existingOrder = await Order.findById(existingPayment.order);
      return res.json({ order: existingOrder, payment: existingPayment });
    }

    const { orderItems, totalAmount, hasPhysicalItems } =
      await prepareOrderItemsAndTotals(items, shippingAddress);

    // Descuento atómico de stock para libros físicos antes de confirmar
    for (const item of orderItems) {
      if (item.format === "fisico") {
        const updated = await Book.findOneAndUpdate(
          { _id: item.book, isActive: true, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true }
        );
        if (!updated) {
          throw Object.assign(
            new Error(`Stock insuficiente al procesar "${item.title}"`),
            { statusCode: 409 }
          );
        }
        decrementedBooks.push({ bookId: item.book, quantity: item.quantity });
      }
    }

    const captureData = await capturePayPalOrder(paypalOrderId);
    if (captureData.status !== "COMPLETED") {
      throw Object.assign(
        new Error(`Pago no completado en PayPal (estado: ${captureData.status})`),
        { statusCode: 400 }
      );
    }

    const captureId =
      captureData.purchase_units?.[0]?.payments?.captures?.[0]?.id || "";
    const orderNumber = `LY-${Date.now().toString().slice(-6)}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items: orderItems,
      totalAmount,
      hasPhysicalItems,
      shippingAddress: hasPhysicalItems ? shippingAddress : undefined,
      status: hasPhysicalItems ? "Pendiente" : "Entregado",
      paymentStatus: "paid",
      paypalOrderId,
    });

    const payment = await Payment.create({
      order: order._id,
      user: req.user._id,
      provider: "paypal",
      paypalOrderId,
      paypalCaptureId: captureId,
      amount: totalAmount,
      currency: "USD",
      status: "COMPLETED",
      rawResponse: captureData,
    });

    let shipment = null;
    if (hasPhysicalItems) {
      shipment = await Shipment.create({
        order: order._id,
        user: req.user._id,
        shippingAddress,
        status: "Pendiente",
        history: [{ status: "Pendiente", note: "Pedido confirmado y pagado" }],
      });
    }

    const populatedOrder = await Order.findById(order._id).populate(
      "user",
      "name email"
    );
    emitOrderCreated(populatedOrder);

    res.status(201).json({
      order: populatedOrder,
      payment,
      shipment,
    });
  } catch (error) {
    // Rollback manual de stock si ocurrió algún error tras descontar
    for (const entry of decrementedBooks) {
      await Book.findByIdAndUpdate(entry.bookId, {
        $inc: { stock: entry.quantity },
      }).catch(() => {});
    }
    next(error);
  }
};

exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate("order", "orderNumber status totalAmount")
      .sort({ createdAt: -1 });
    res.json({ payments });
  } catch (error) {
    next(error);
  }
};

exports.getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate("user", "name email")
      .populate("order", "orderNumber status")
      .sort({ createdAt: -1 });
    res.json({ payments });
  } catch (error) {
    next(error);
  }
};
