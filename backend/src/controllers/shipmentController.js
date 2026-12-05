const Order = require("../models/Order");
const Shipment = require("../models/Shipment");
const { emitOrderStatusUpdated } = require("../sockets/socket");

exports.getMyShipments = async (req, res, next) => {
  try {
    const shipments = await Shipment.find({ user: req.user._id })
      .populate("order", "orderNumber totalAmount status")
      .sort({ updatedAt: -1 });
    res.json({ shipments });
  } catch (error) {
    next(error);
  }
};

exports.getAllShipments = async (req, res, next) => {
  try {
    const shipments = await Shipment.find()
      .populate("user", "name email")
      .populate("order", "orderNumber totalAmount status")
      .sort({ updatedAt: -1 });
    res.json({ shipments });
  } catch (error) {
    next(error);
  }
};

exports.updateShipment = async (req, res, next) => {
  try {
    const { status, trackingCode, note } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) {
      return res.status(404).json({ message: "Envío no encontrado" });
    }

    if (status) {
      if (!Order.ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Estado de envío inválido" });
      }
      shipment.status = status;
      shipment.history.push({
        status,
        note: note || `Envío actualizado a ${status}`,
      });
    }
    if (trackingCode !== undefined) {
      shipment.trackingCode = trackingCode;
    }
    shipment.updatedBy = req.user._id;
    await shipment.save();

    const order = await Order.findById(shipment.order).populate(
      "user",
      "name email"
    );
    if (order && status) {
      order.status = status;
      await order.save();
      emitOrderStatusUpdated(order, shipment);
    }

    res.json({ shipment, order });
  } catch (error) {
    next(error);
  }
};
