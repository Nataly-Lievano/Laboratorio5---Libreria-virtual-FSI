"use client";

import React, { useState } from "react";
import { Plus, Edit2, Power, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Book, BookFormat } from "@/types";

interface CatalogManagerProps {
  books: Book[];
  onRefresh: () => Promise<void>;
}

interface BookFormState {
  title: string;
  author: string;
  genre: string;
  description: string;
  isbn: string;
  price: string;
  format: BookFormat;
  stock: string;
  coverImage: string;
  ebookFile: string;
}

const emptyForm: BookFormState = {
  title: "",
  author: "",
  genre: "",
  description: "",
  isbn: "",
  price: "",
  format: "fisico",
  stock: "10",
  coverImage: "",
  ebookFile: "sample-ebook.pdf",
};

export function CatalogManager({ books, onRefresh }: CatalogManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [form, setForm] = useState<BookFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingBook(null);
    setForm(emptyForm);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (book: Book) => {
    setEditingBook(book);
    setForm({
      title: book.title,
      author: book.author,
      genre: book.genre,
      description: book.description,
      isbn: book.isbn || "",
      price: String(book.price),
      format: book.format,
      stock: String(book.stock),
      coverImage: book.coverImage || "",
      ebookFile: book.ebookFile || "sample-ebook.pdf",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: form.format === "fisico" ? Number(form.stock) : 0,
      };
      if (editingBook) {
        await apiFetch(`/books/${editingBook._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/books", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar libro");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (book: Book) => {
    await apiFetch(`/books/${book._id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !book.isActive }),
    });
    await onRefresh();
  };

  const handleQuickStock = async (bookId: string, stock: number) => {
    await apiFetch(`/inventory/${bookId}`, {
      method: "PATCH",
      body: JSON.stringify({ stock: Math.max(0, stock) }),
    });
    await onRefresh();
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-stone-900">
          Catálogo e Inventario ({books.length})
        </h2>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-800"
        >
          <Plus className="h-4 w-4" />
          Nuevo Libro
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">Libro</th>
              <th className="px-4 py-3">Género</th>
              <th className="px-4 py-3">Formato</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {books.map((book) => (
              <tr key={book._id} className="hover:bg-stone-50/60">
                <td className="px-4 py-3">
                  <p className="font-bold text-stone-900">{book.title}</p>
                  <p className="text-xs text-stone-500">{book.author}</p>
                </td>
                <td className="px-4 py-3 text-stone-700">{book.genre}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      book.format === "fisico"
                        ? "bg-stone-900 text-white"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {book.format === "fisico" ? "Físico" : "E-Book"}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold text-stone-900">
                  ${book.price.toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  {book.format === "fisico" ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          handleQuickStock(book._id, book.stock - 1)
                        }
                        className="rounded border border-stone-200 px-2 py-0.5 text-xs font-bold hover:bg-stone-100"
                      >
                        -
                      </button>
                      <span
                        className={`min-w-7 text-center font-bold ${
                          book.stock <= 5 ? "text-red-600" : "text-stone-900"
                        }`}
                      >
                        {book.stock}
                      </span>
                      <button
                        onClick={() =>
                          handleQuickStock(book._id, book.stock + 1)
                        }
                        className="rounded border border-stone-200 px-2 py-0.5 text-xs font-bold hover:bg-stone-100"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-stone-400">Ilimitado</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      book.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {book.isActive ? "Activo" : "Desactivado"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => openEdit(book)}
                      title="Editar"
                      className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleToggleActive(book)}
                      title={book.isActive ? "Desactivar" : "Activar"}
                      className={`rounded-lg p-1.5 ${
                        book.isActive
                          ? "text-red-600 hover:bg-red-50"
                          : "text-emerald-600 hover:bg-emerald-50"
                      }`}
                    >
                      <Power className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Create / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900">
                {editingBook ? "Editar Libro" : "Agregar Nuevo Libro"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Título *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Autor *
                  </label>
                  <input
                    required
                    value={form.author}
                    onChange={(e) =>
                      setForm({ ...form, author: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Género *
                  </label>
                  <input
                    required
                    value={form.genre}
                    onChange={(e) =>
                      setForm({ ...form, genre: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-600"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Descripción *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-600"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Formato *
                  </label>
                  <select
                    value={form.format}
                    onChange={(e) =>
                      setForm({ ...form, format: e.target.value as BookFormat })
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-600"
                  >
                    <option value="fisico">Físico</option>
                    <option value="electronico">E-Book</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Precio (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={form.format === "electronico"}
                    value={form.format === "electronico" ? "0" : form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-600 disabled:bg-stone-100"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  URL de Portada
                </label>
                <input
                  value={form.coverImage}
                  onChange={(e) =>
                    setForm({ ...form, coverImage: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-amber-700 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                >
                  {saving ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
