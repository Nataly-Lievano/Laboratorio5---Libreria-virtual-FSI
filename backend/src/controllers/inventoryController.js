const Book = require("../models/Book");

exports.getInventory = async (req, res, next) => {
  try {
    const books = await Book.find({ format: "fisico" })
      .select("title author genre price stock isActive updatedAt")
      .sort({ stock: 1, title: 1 });

    res.json({
      inventory: books,
      lowStockCount: books.filter((b) => b.isActive && b.stock <= 5).length,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateStock = async (req, res, next) => {
  try {
    const { stock } = req.body;
    const parsedStock = Number(stock);
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      return res
        .status(400)
        .json({ message: "El stock debe ser un número mayor o igual a 0" });
    }

    const book = await Book.findById(req.params.bookId);
    if (!book) {
      return res.status(404).json({ message: "Libro no encontrado" });
    }
    if (book.format !== "fisico") {
      return res
        .status(400)
        .json({ message: "Solo los libros físicos gestionan inventario de stock" });
    }

    book.stock = parsedStock;
    await book.save();
    res.json({ book });
  } catch (error) {
    next(error);
  }
};

exports.validateCartStock = async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "El carrito está vacío" });
    }

    const errors = [];
    let hasPhysicalItems = false;
    let totalAmount = 0;

    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const book = await Book.findById(item.bookId);
      if (!book || !book.isActive) {
        errors.push(`El libro solicitado ya no está disponible.`);
        continue;
      }
      if (book.format === "fisico") {
        hasPhysicalItems = true;
        if (book.stock < qty) {
          errors.push(
            `Stock insuficiente para "${book.title}". Disponible: ${book.stock}, solicitado: ${qty}.`
          );
        }
      }
      totalAmount += book.price * qty;
    }

    res.json({
      valid: errors.length === 0,
      errors,
      hasPhysicalItems,
      totalAmount: Number(totalAmount.toFixed(2)),
    });
  } catch (error) {
    next(error);
  }
};
