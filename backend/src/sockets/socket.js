const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const env = require("../config/env");

let io = null;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.frontendUrls,
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error("Token requerido para Socket.IO"));
      }
      const decoded = jwt.verify(token, env.jwtSecret);
      socket.user = { id: decoded.id, role: decoded.role };
      next();
    } catch (err) {
      next(new Error("Token inválido en Socket.IO"));
    }
  });

  io.on("connection", (socket) => {
    const { id, role } = socket.user;
    socket.join(`user:${id}`);
    if (role === "admin") {
      socket.join("admin");
    }

    socket.on("disconnect", () => {
      // Limpieza automática de salas por Socket.IO
    });
  });

  return io;
}

function getIO() {
  return io;
}

function getUserId(order) {
  if (!order?.user) return "";
  return (order.user._id || order.user).toString();
}

function emitOrderCreated(order) {
  if (!io) return;
  io.to("admin").emit("order:created", order);
  const userId = getUserId(order);
  if (userId) {
    io.to(`user:${userId}`).emit("order:created", order);
  }
}

function emitOrderStatusUpdated(order, shipment = null) {
  if (!io) return;
  const payload = {
    orderId: order._id.toString(),
    orderNumber: order.orderNumber,
    status: order.status,
    updatedAt: order.updatedAt,
    shipment,
    order,
  };
  io.to("admin").emit("order:statusUpdated", payload);
  const userId = getUserId(order);
  if (userId) {
    io.to(`user:${userId}`).emit("order:statusUpdated", payload);
  }
}

module.exports = {
  initSocket,
  getIO,
  emitOrderCreated,
  emitOrderStatusUpdated,
};
