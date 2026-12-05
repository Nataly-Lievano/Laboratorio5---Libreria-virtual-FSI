const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "El título es obligatorio"],
      trim: true,
      index: true,
    },
    author: {
      type: String,
      required: [true, "El autor es obligatorio"],
      trim: true,
      index: true,
    },
    genre: {
      type: String,
      required: [true, "El género es obligatorio"],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
    },
    isbn: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "El precio es obligatorio"],
      min: [0, "El precio no puede ser negativo"],
    },
    format: {
      type: String,
      enum: ["fisico", "electronico"],
      required: [true, "El formato es obligatorio"],
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "El stock no puede ser negativo"],
    },
    coverImage: {
      type: String,
      default: "",
    },
    ebookFile: {
      type: String,
      default: "sample-ebook.pdf",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

bookSchema.index({ title: "text", author: "text", genre: "text" });

module.exports = mongoose.model("Book", bookSchema);
