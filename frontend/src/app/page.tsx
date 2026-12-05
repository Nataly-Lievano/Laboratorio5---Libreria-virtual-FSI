"use client";

import React, { useEffect, useState } from "react";
import { Search, SlidersHorizontal, BookOpen } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Book } from "@/types";
import { BookCard } from "@/components/BookCard";

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("Todos");
  const [selectedFormat, setSelectedFormat] = useState("todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (selectedGenre !== "Todos") params.set("genre", selectedGenre);
      if (selectedFormat !== "todos") params.set("format", selectedFormat);

      setLoading(true);
      apiFetch<{ books: Book[]; genres: string[] }>(
        `/books?${params.toString()}`
      )
        .then((data) => {
          setBooks(data.books);
          setGenres(data.genres);
          setError(null);
        })
        .catch((err) => {
          setError(err.message || "Error al cargar el catálogo");
        })
        .finally(() => setLoading(false));
    }, 250);

    return () => clearTimeout(timer);
  }, [search, selectedGenre, selectedFormat]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <section className="mb-8 rounded-3xl bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900 p-8 text-white shadow-lg sm:p-10">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
            Librería física y digital
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Descubre tu próxima gran lectura en LibroYa
          </h1>
          <p className="mt-3 text-base text-stone-300">
            Explora nuestro catálogo de libros impresos con seguimiento de envío
            en tiempo real y e-books con descarga inmediata.
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="mb-8 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, autor o género..."
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-amber-600 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-stone-600">
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filtros:</span>
          </div>

          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 outline-none focus:border-amber-600"
          >
            <option value="Todos">Todos los géneros</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={selectedFormat}
            onChange={(e) => setSelectedFormat(e.target.value)}
            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 outline-none focus:border-amber-600"
          >
            <option value="todos">Todos los formatos</option>
            <option value="fisico">Libro Físico</option>
            <option value="electronico">E-Book (Digital)</option>
          </select>
        </div>
      </section>

      {/* Catalog Grid */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-2xl border border-stone-200 bg-stone-200/60"
            />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <BookOpen className="h-12 w-12 text-stone-400" />
          <h2 className="mt-3 text-lg font-semibold text-stone-800">
            No encontramos libros con esos criterios
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Prueba limpiando los filtros o buscando otro título o autor.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
