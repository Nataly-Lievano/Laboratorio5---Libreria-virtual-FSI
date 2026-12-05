function errorHandler(err, req, res, next) {
  console.error("[API Error]", err);

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(". ") });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Identificador inválido" });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: "Registro duplicado" });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Error interno del servidor",
  });
}

module.exports = errorHandler;
