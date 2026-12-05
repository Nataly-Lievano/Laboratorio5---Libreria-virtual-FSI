export type UserRole = "cliente" | "admin";

export type BookFormat = "fisico" | "electronico";

export type OrderStatus =
  | "Pendiente"
  | "En preparación"
  | "Enviado"
  | "Entregado";

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
}

export interface Book {
  _id: string;
  title: string;
  author: string;
  genre: string;
  description: string;
  isbn?: string;
  price: number;
  format: BookFormat;
  stock: number;
  coverImage?: string;
  ebookFile?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface CartItem {
  book: Book;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface OrderItem {
  book: string;
  title: string;
  author: string;
  format: BookFormat;
  price: number;
  quantity: number;
  ebookFile?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: User | string;
  items: OrderItem[];
  totalAmount: number;
  hasPhysicalItems: boolean;
  shippingAddress?: ShippingAddress;
  status: OrderStatus;
  paymentStatus: "pending" | "paid" | "failed";
  paypalOrderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Shipment {
  _id: string;
  order: string | Order;
  user: string | User;
  shippingAddress?: ShippingAddress;
  status: OrderStatus;
  trackingCode?: string;
  history: { status: OrderStatus; note: string; timestamp: string }[];
  updatedAt: string;
}
