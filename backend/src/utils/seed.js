const connectDB = require("../config/db");
const User = require("../models/User");
const Book = require("../models/Book");

const sampleBooks = [
  {
    title: "Cien años de soledad",
    author: "Gabriel García Márquez",
    genre: "Realismo Mágico",
    description:
      "La obra maestra que narra la historia de la familia Buendía en el mítico pueblo de Macondo a lo largo de siete generaciones.",
    isbn: "978-0307474728",
    price: 22.5,
    format: "fisico",
    stock: 18,
    coverImage:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "El amor en los tiempos del cólera",
    author: "Gabriel García Márquez",
    genre: "Romance",
    description:
      "Una historia inolvidable de amor paciente y perseverante entre Florentino Ariza y Fermina Daza.",
    isbn: "978-0307389732",
    price: 14.0,
    format: "electronico",
    stock: 0,
    ebookFile: "sample-ebook.pdf",
    coverImage:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "1984",
    author: "George Orwell",
    genre: "Ciencia Ficción",
    description:
      "Distopía clásica sobre la vigilancia totalitaria, el control del lenguaje y la lucha por la libertad individual.",
    isbn: "978-0451524935",
    price: 16.9,
    format: "fisico",
    stock: 25,
    coverImage:
      "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    genre: "Tecnología",
    description:
      "Manual esencial de buenas prácticas, principios y patrones para escribir código limpio y mantenible.",
    isbn: "978-0132350884",
    price: 29.99,
    format: "electronico",
    stock: 0,
    ebookFile: "sample-ebook.pdf",
    coverImage:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "La sombra del viento",
    author: "Carlos Ruiz Zafón",
    genre: "Misterio",
    description:
      "Un joven descubre un libro maldito en el Cementerio de los Libros Olvidados en la Barcelona de 1945.",
    isbn: "978-0143034902",
    price: 21.0,
    format: "fisico",
    stock: 12,
    coverImage:
      "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Sapiens: De animales a dioses",
    author: "Yuval Noah Harari",
    genre: "Historia",
    description:
      "Un recorrido fascinante por la historia de la humanidad, desde la revolución cognitiva hasta la era moderna.",
    isbn: "978-0062316097",
    price: 18.5,
    format: "electronico",
    stock: 0,
    ebookFile: "sample-ebook.pdf",
    coverImage:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Rayuela",
    author: "Julio Cortázar",
    genre: "Ficción",
    description:
      "Novela experimental y emblemática del boom latinoamericano que puede leerse en múltiples órdenes.",
    isbn: "978-8437604572",
    price: 19.75,
    format: "fisico",
    stock: 9,
    coverImage:
      "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "El Principito",
    author: "Antoine de Saint-Exupéry",
    genre: "Clásicos",
    description:
      "Un cuento poético e ilustrado sobre la amistad, el amor y el sentido de la vida.",
    isbn: "978-0156012195",
    price: 9.99,
    format: "electronico",
    stock: 0,
    ebookFile: "sample-ebook.pdf",
    coverImage:
      "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80",
  },
];

async function seed() {
  const connected = await connectDB();
  if (!connected) {
    process.exit(1);
  }

  const adminEmail = "admin@libroya.com";
  const clientEmail = "cliente@libroya.com";

  if (!(await User.findOne({ email: adminEmail }))) {
    await User.create({
      name: "Administrador LibroYa",
      email: adminEmail,
      password: "Admin123!",
      role: "admin",
    });
    console.log(`[Seed] Admin creado: ${adminEmail} / Admin123!`);
  }

  if (!(await User.findOne({ email: clientEmail }))) {
    await User.create({
      name: "Cliente Demo",
      email: clientEmail,
      password: "Cliente123!",
      role: "cliente",
    });
    console.log(`[Seed] Cliente creado: ${clientEmail} / Cliente123!`);
  }

  const count = await Book.countDocuments();
  if (count === 0) {
    await Book.insertMany(sampleBooks);
    console.log(`[Seed] ${sampleBooks.length} libros insertados.`);
  } else {
    console.log(`[Seed] Ya existen ${count} libros en la base de datos.`);
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error("[Seed] Error:", err);
  process.exit(1);
});
