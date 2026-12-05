import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "LibroYa | Tu Librería Online",
  description:
    "Compra libros físicos y electrónicos con envío en tiempo real y descarga inmediata.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col antialiased">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-stone-200 bg-white py-6 text-center text-sm text-stone-500">
            © {new Date().getFullYear()} LibroYa — Librería Digital y Física
          </footer>
        </Providers>
      </body>
    </html>
  );
}
