const Book = require("../models/Book");

exports.getBooks = async (req, res, next) => {
  try {
    const { search, genre, format, page = 1, limit = 24 } = req.query;
    const filter = { isActive: true };

    if (genre && genre !== "Todos") {
      filter.genre = { $regex: new RegExp(`^${genre}$`, "i") };
    }
    if (format && ["fisico", "electronico"].includes(format)) {
      filter.format = format;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { author: regex }, { genre: regex }];
    }

    const skip = (Math.max(Number(page), 1) - 1) * Number(limit);
    const [books, total, genres] = await Promise.all([
      Book.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Book.countDocuments(filter),
      Book.distinct("genre", { isActive: true }),
    ]);

    res.json({
      books,
      total,
      genres: genres.sort(),
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAdminBooks = async (req, res, next) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json({ books });
  } catch (error) {
    next(error);
  }
};

exports.getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Libro no encontrado" });
    }
    res.json({ book });
  } catch (error) {
    next(error);
  }
};

exports.createBook = async (req, res, next) => {
  try {
    const {
      title,
      author,
      genre,
      description,
      isbn,
      price,
      format,
      stock,
      coverImage,
      ebookFile,
    } = req.body;

    const book = await Book.create({
      title,
      author,
      genre,
      description,
      isbn,
      price: Number(price),
      format,
      stock: format === "fisico" ? Math.max(0, Number(stock) || 0) : 0,
      coverImage: coverImage || "",
      ebookFile: format === "electronico" ? ebookFile || "sample-ebook.pdf" : "",
      isActive: true,
    });

    res.status(201).json({ book });
  } catch (error) {
    next(error);
  }
};

exports.updateBook = async (req, res, next) => {
  try {
    const allowedFields = [
      "title",
      "author",
      "genre",
      "description",
      "isbn",
      "price",
      "format",
      "stock",
      "coverImage",
      "ebookFile",
      "isActive",
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.price !== undefined) {
      updates.price = Math.max(0, Number(updates.price));
    }
    if (updates.stock !== undefined) {
      updates.stock = Math.max(0, Number(updates.stock));
    }

    const book = await Book.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!book) {
      return res.status(404).json({ message: "Libro no encontrado" });
    }
    res.json({ book });
  } catch (error) {
    next(error);
  }
};

exports.toggleBookStatus = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Libro no encontrado" });
    }
    book.isActive =
      typeof req.body.isActive === "boolean"
        ? req.body.isActive
        : !book.isActive;
    await book.save();
    res.json({ book });
  } catch (error) {
    next(error);
  }
};
