const path = require("path");
const fs = require("fs");
const Order = require("../models/Order");
const Shipment = require("../models/Shipment");
const { emitOrderStatusUpdated } = require("../sockets/socket");

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "user",
      "name email"
    );
    if (!order) {
      return res.status(404).json({ message: "Pedido no encontrado" });
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "No tienes acceso a este pedido" });
    }

    const shipment = await Shipment.findOne({ order: order._id });
    res.json({ order, shipment });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, trackingCode } = req.body;
    if (!Order.ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Estado de pedido inválido" });
    }

    const order = await Order.findById(req.params.id).populate(
      "user",
      "name email"
    );
    if (!order) {
      return res.status(404).json({ message: "Pedido no encontrado" });
    }

    order.status = status;
    await order.save();

    let shipment = await Shipment.findOne({ order: order._id });
    if (shipment) {
      shipment.status = status;
      shipment.updatedBy = req.user._id;
      if (trackingCode !== undefined) shipment.trackingCode = trackingCode;
      shipment.history.push({
        status,
        note: note || `Estado actualizado a ${status}`,
      });
      await shipment.save();
    }

    emitOrderStatusUpdated(order, shipment);
    res.json({ order, shipment });
  } catch (error) {
    next(error);
  }
};

exports.downloadEbook = async (req, res, next) => {
  try {
    const { orderId, bookId } = req.params;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Pedido no encontrado" });
    }

    const isOwner = order.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Acceso denegado a esta descarga" });
    }

    if (order.paymentStatus !== "paid") {
      return res
        .status(403)
        .json({ message: "El pago del pedido aún no ha sido confirmado" });
    }

    const item = order.items.find(
      (i) => i.book.toString() === bookId && i.format === "electronico"
    );
    if (!item) {
      return res
        .status(404)
        .json({ message: "Libro electrónico no encontrado en este pedido" });
    }

    const safeFileName = path.basename(item.ebookFile || "sample-ebook.pdf");
    const filePath = path.join(
      __dirname,
      "..",
      "..",
      "storage",
      "ebooks",
      safeFileName
    );
    const fallbackPath = path.join(
      __dirname,
      "..",
      "..",
      "storage",
      "ebooks",
      "sample-ebook.pdf"
    );

    const targetPath = fs.existsSync(filePath) ? filePath : fallbackPath;
    if (!fs.existsSync(targetPath)) {
      return res
        .status(404)
        .json({ message: "Archivo de libro electrónico no disponible" });
    }

    const downloadName = `${item.title.replace(/[^a-z0-9]/gi, "_")}.pdf`;
    res.download(targetPath, downloadName);
  } catch (error) {
    next(error);
  }
};
