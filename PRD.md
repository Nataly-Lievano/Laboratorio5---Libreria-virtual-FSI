# Product Requirements Document (PRD) — LibroYa

**Versión:** 1.0  
**Fecha:** 2026-12-05  
**Producto:** LibroYa — Plataforma E-Commerce de Libros Físicos y Electrónicos  

---

## 1. Resumen Ejecutivo y Visión del Producto

**LibroYa** es una aplicación web full-stack de comercio electrónico especializada en la venta de libros físicos y electrónicos (e-books). Su objetivo es ofrecer una experiencia de compra fluida, segura y moderna para lectores, junto con un panel operativo en tiempo real para administradores que gestionan el catálogo, el inventario y el ciclo de preparación y envío de pedidos.

La plataforma está diseñada con una arquitectura desacoplada en dos servicios independientes (**frontend** en Next.js App Router y **backend** en Node.js + Express + Socket.IO) conectados a **MongoDB Atlas** mediante **Mongoose**, con procesamiento de pagos vía **PayPal Sandbox** y lista para despliegue independiente en **Railway**.

---

## 2. Problemas que Resuelve la Aplicación

1. **Sobreventa y desincronización de inventario**: En librerías en línea tradicionales sin validación atómica en servidor, múltiples clientes pueden comprar las últimas unidades de un libro físico simultáneamente. LibroYa valida existencias y descuenta stock de forma atómica al confirmar el pago en el backend, evitando ventas superiores al inventario real.
2. **Falta de visibilidad en tiempo real del estado del pedido**: Los clientes suelen depender de recargar páginas o esperar correos tardíos para conocer el avance de su compra. Con Socket.IO y el tablero Kanban, cualquier cambio de estado realizado por el administrador (`Pendiente` → `En preparación` → `Enviado` → `Entregado`) se refleja al instante en la pantalla del cliente.
3. **Gestión unificada de productos físicos y digitales con reglas distintas**: Vender libros físicos y e-books en un mismo flujo suele generar fricción (pedir dirección física para descargas digitales, duplicar licencias en el carrito o exponer archivos sin pago confirmado). LibroYa adapta el checkout condicionalmente, limita cada e-book a una única licencia por compra y habilita la descarga segura solo tras confirmar el pago.
4. **Manipulación de precios y pagos no verificados en cliente**: Al delegar el cálculo de totales al frontend, un usuario malintencionado podría alterar importes. El backend de LibroYa recalcula todos los totales desde MongoDB y confirma la captura directamente contra la API de PayPal Sandbox antes de registrar el pedido.
5. **Cuellos de botella operativos para el administrador**: Centraliza en un solo dashboard la gestión del catálogo (altas, ediciones, precios, activación/desactivación y stock) junto con el despacho visual de pedidos mediante Drag & Drop.

---

## 3. Roles de Usuario

| Rol | Descripción | Capacidades Principales |
|---|---|---|
| **Cliente** (`cliente`) | Usuario comprador autenticado (y visitante en catálogo). | Explorar catálogo, buscar/filtrar libros, ver detalles, gestionar carrito, ingresar dirección de entrega (cuando aplica), pagar con PayPal Sandbox, seguir pedidos en tiempo real y descargar e-books comprados. |
| **Administrador** (`admin`) | Operador y gestor de la librería. | Acceso al Dashboard Admin: crear, editar, activar/desactivar libros, modificar precios y stock, gestionar el tablero Kanban de pedidos en tiempo real y consultar el historial completo de pedidos y envíos. |

---

## 4. Requisitos Funcionales

### 3.1 Autenticación y Autorización
- Registro e inicio de sesión mediante correo electrónico y contraseña (hash con `bcryptjs`).
- Emisión de tokens **JWT** con expiración configurable (`JWT_EXPIRES_IN`).
- Protección de rutas en backend (`protect`, `authorize(...roles)`) y vistas protegidas en frontend (`/admin`, `/orders`, `/checkout`).

### 3.2 Catálogo y Búsqueda de Libros
- Listado público de libros activos (`isActive: true`).
- Búsqueda por **título**, **autor** o **género**.
- Filtros por **género** y **formato** (`fisico` o `electronico`).
- Página de detalle (`/books/[id]`) con portada, sinopsis, ISBN, formato, precio y disponibilidad.

### 3.3 Carrito de Compras
- Persistencia local en `localStorage` (`CartContext`).
- **Libros físicos**: permiten seleccionar cantidad sujeta al stock disponible (`quantity <= stock`).
- **Libros electrónicos (e-books)**: limitados estrictamente a **1 licencia por compra**; no permiten sumar unidades adicionales ni duplicarse en el carrito.

### 3.4 Checkout Condicional y Pagos con PayPal Sandbox
- **Dirección de entrega condicional**:
  - Obligatoria cuando el carrito contiene al menos un libro físico (`hasPhysicalItems === true`).
  - Omitida automáticamente cuando el carrito contiene únicamente e-books (entrega digital inmediata).
- **Validación en servidor**:
  - Cálculo del importe total exclusivamente en backend a partir de los precios vigentes en MongoDB.
  - Validación de stock y bloqueo de compras superiores a las existencias disponibles.
- **Integración PayPal Sandbox**:
  - Creación de orden (`POST /api/payments/create-order`).
  - Captura y verificación de estado `COMPLETED` (`POST /api/payments/capture-order`).
  - Descuento atómico de inventario (`findOneAndUpdate` con condición `stock: { $gte: quantity }`) y rollback automático si ocurre un error.
  - Registro automático de `Order`, `Payment` y `Shipment` (si contiene ítems físicos).

### 3.5 Descarga de Libros Electrónicos
- Una vez confirmado el pago (`paymentStatus === 'paid'`), el cliente puede descargar sus e-books desde `/orders`.
- Endpoint protegido (`GET /api/orders/:orderId/download/:bookId`) que valida la propiedad del pedido y el estado del pago antes de entregar el archivo.
- El botón de descarga se muestra únicamente al cliente comprador (oculto en la vista administrativa).

### 3.6 Seguimiento en Tiempo Real y Tablero Kanban
- **Tablero Kanban (`/admin`)** con 4 columnas de estado:
  1. `Pendiente`
  2. `En preparación`
  3. `Enviado`
  4. `Entregado`
- Soporte para arrastrar y soltar (Drag & Drop) tarjetas entre columnas o cambiar estado mediante selector rápido.
- **Actualización en tiempo real (Socket.IO)**:
  - Al crear un pedido o cambiar su estado en el Kanban, el backend emite eventos a la sala `admin` y a la sala privada del cliente `user:<id>`.
  - La vista del cliente (`/orders`) actualiza la barra de progreso y estado del envío sin recargar la página.
- **Historial de Pedidos (`/orders`)**:
  - Vista de cliente: muestra sus propios pedidos con barra de progreso de 4 pasos y descarga de e-books.
  - Vista de administrador: muestra todos los pedidos de la tienda con filtro por estado (`Todos`, `Pendiente`, `En preparación`, `Enviado`, `Entregado`), datos del cliente y etiqueta de estado actual.

---

## 5. Requisitos No Funcionales

- **Arquitectura desacoplada**: Frontend y backend en directorios separados (`frontend/` y `backend/`) con `package.json` y configuración de despliegue independientes.
- **Seguridad**:
  - Contraseñas cifradas con `bcryptjs`.
  - Cabeceras HTTP seguras con `helmet`.
  - CORS configurado dinámicamente mediante `FRONTEND_URL`.
  - Autenticación JWT en rutas REST y en el handshake de Socket.IO.
- **Integridad de datos**: Validación de stock y cálculo de montos en el servidor; prevención de sobreventa mediante actualización condicional atómica.
- **Diseño e interfaz**: Interfaz limpia, moderna, responsive (móvil, tablet y escritorio) construida con Tailwind CSS.
- **Despliegue en la nube**: Preparado para Railway mediante `railway.toml`, enlace a `0.0.0.0:$PORT` y endpoint `/api/health`.

---

## 6. Arquitectura Técnica y Modelo de Datos

### Stack Tecnológico
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, `@paypal/react-paypal-js`, `socket.io-client`.
- **Backend**: Node.js, Express 4, Socket.IO 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`.
- **Base de datos**: MongoDB Atlas.
- **Pasarela de pagos**: PayPal REST API v2 (Sandbox).

### Colecciones en MongoDB (Mongoose)
1. **`User`**: `name`, `email` (único), `password` (hash), `role` (`cliente` | `admin`), `isActive`.
2. **`Book`**: `title`, `author`, `genre`, `description`, `isbn`, `price`, `format` (`fisico` | `electronico`), `stock`, `coverImage`, `ebookFile`, `isActive`.
3. **`Order`**: `orderNumber` (único), `user`, `items`, `totalAmount`, `hasPhysicalItems`, `shippingAddress`, `status`, `paymentStatus`, `paypalOrderId`.
4. **`Payment`**: `order`, `user`, `provider` (`paypal`), `paypalOrderId` (único), `paypalCaptureId`, `amount`, `currency`, `status`, `rawResponse`.
5. **`Shipment`**: `order` (único), `user`, `shippingAddress`, `status`, `trackingCode`, `updatedBy`, `history`.

---

## 7. Contratos de API REST y WebSockets

### Endpoints REST (`backend/src/routes/`)
- **Salud**: `GET /api/health`
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Usuarios**: `GET /api/users/profile`, `PUT /api/users/profile`, `GET /api/users` (admin), `PATCH /api/users/:id` (admin)
- **Libros**: `GET /api/books`, `GET /api/books/:id`, `GET /api/books/admin/all` (admin), `POST /api/books` (admin), `PUT /api/books/:id` (admin), `PATCH /api/books/:id/status` (admin)
- **Inventario**: `GET /api/inventory` (admin), `PATCH /api/inventory/:bookId` (admin), `POST /api/inventory/validate`
- **Pagos**: `POST /api/payments/create-order`, `POST /api/payments/capture-order`, `GET /api/payments/my`, `GET /api/payments` (admin)
- **Pedidos**: `GET /api/orders/my`, `GET /api/orders` (admin), `GET /api/orders/:id`, `GET /api/orders/:orderId/download/:bookId`, `PATCH /api/orders/:id/status` (admin)
- **Envíos**: `GET /api/shipments/my`, `GET /api/shipments` (admin), `PATCH /api/shipments/:id` (admin)

### Eventos Socket.IO
- `order:created` → Notifica a `admin` y `user:<id>` cuando un pago se confirma y registra un nuevo pedido.
- `order:statusUpdated` → Notifica a `admin` y `user:<id>` cuando cambia el estado del pedido/envío desde el tablero Kanban o API de envíos.

---

## 8. Despliegue en Producción (Railway)

La aplicación se despliega como dos servicios independientes dentro de Railway:
- **Backend (`libroya-backend`)**: `https://libroya-backend-production.up.railway.app`
- **Frontend (`libroya-frontend`)**: `https://libroya-frontend-production.up.railway.app`
