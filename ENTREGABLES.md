# Entregables del Proyecto — LibroYa

## 1. Repositorio Git y Estructura
- **Repositorio local inicializado** en rama `main` con `.gitignore` excluyendo `.env`, `node_modules/` y `.next/`.
- **Archivos de ejemplo sin secretos**: [backend/.env.example](backend/.env.example) y [frontend/.env.example](frontend/.env.example).
- **Documentación**: [README.md](README.md) y [PRD.md](PRD.md).

---

## 2. URLs Desplegadas en Railway
- **Frontend (Next.js App Router):** https://libroya-frontend-production.up.railway.app
- **Backend (Express + Socket.IO):** https://libroya-backend-production.up.railway.app
- **Proyecto Railway:** https://railway.com/project/dee23654-f22f-4753-b99d-ed50e05485b9

---

## 3. Diagrama de Arquitectura y Justificación de Decisiones

```mermaid
flowchart LR
    U["Cliente / Admin (Navegador)"] -->|HTTPS| FE["Frontend Next.js\n(Railway)"]
    FE -->|REST API + JWT| BE["Backend Express\n(Railway)"]
    FE <-->|WebSockets + JWT| IO["Socket.IO Server\n(Backend)"]
    BE -->|Mongoose ODM| DB[("MongoDB Atlas")]
    BE -->|REST API v2| PP["PayPal Sandbox"]
```

### Justificación de Decisiones Técnicas
1. **Separación Frontend (Next.js App Router) y Backend (Express + Socket.IO):** Permite escalar y desplegar ambos servicios de forma independiente en Railway, manteniendo conexiones WebSocket persistentes en Node.js sin las limitaciones serverless de rutas API tradicionales.
2. **MongoDB Atlas + Mongoose:** Esquema flexible para modelar libros físicos y electrónicos, historial de envíos embebido y validación de tipos/índices de búsqueda (`title`, `author`, `genre`).
3. **Autenticación JWT en Header Bearer:** Evita problemas de cookies *third-party* entre dominios distintos de Railway (`libroya-frontend...` y `libroya-backend...`), y reutiliza el mismo token en el handshake de Socket.IO.
4. **Cálculo de totales y descuento de stock en backend:** Garantiza que el cliente no pueda alterar precios ni comprar por encima del inventario disponible (operación atómica `findOneAndUpdate` con `stock: { $gte: quantity }` y rollback ante fallo).

---

## 4. Modelos de Datos, Endpoints y Reglas de Autorización

### Modelos de Datos (Mongoose)
- **`User`**: `name`, `email` (único), `password` (hash bcrypt), `role` (`cliente` | `admin`), `isActive`.
- **`Book`**: `title`, `author`, `genre`, `description`, `isbn`, `price`, `format` (`fisico` | `electronico`), `stock`, `coverImage`, `ebookFile`, `isActive`.
- **`Order`**: `orderNumber` (único), `user`, `items`, `totalAmount`, `hasPhysicalItems`, `shippingAddress`, `status` (`Pendiente` | `En preparación` | `Enviado` | `Entregado`), `paymentStatus`, `paypalOrderId`.
- **`Payment`**: `order`, `user`, `provider` (`paypal`), `paypalOrderId`, `paypalCaptureId`, `amount`, `currency`, `status`, `rawResponse`.
- **`Shipment`**: `order` (único), `user`, `shippingAddress`, `status`, `trackingCode`, `updatedBy`, `history`.

### Endpoints Documentados y Autorización
| Módulo | Método y Ruta | Autorización | Descripción |
|---|---|---|---|
| Salud | `GET /api/health` | Público | Healthcheck de Railway |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Público | Registro (`cliente`) y login JWT |
| Auth | `GET /api/auth/me` | Autenticado | Perfil del usuario actual |
| Usuarios | `GET /api/users/profile`, `PUT /api/users/profile` | Autenticado | Ver/editar perfil propio |
| Usuarios | `GET /api/users`, `PATCH /api/users/:id` | `admin` | Listar y administrar usuarios |
| Libros | `GET /api/books`, `GET /api/books/:id` | Público | Catálogo activo, búsqueda y filtros |
| Libros | `GET /api/books/admin/all`, `POST /api/books`, `PUT /api/books/:id`, `PATCH /api/books/:id/status` | `admin` | CRUD y activación/desactivación |
| Inventario | `GET /api/inventory`, `PATCH /api/inventory/:bookId` | `admin` | Consulta y ajuste de stock físico |
| Inventario | `POST /api/inventory/validate` | Autenticado | Validación previa de stock del carrito |
| Pagos | `POST /api/payments/create-order`, `POST /api/payments/capture-order` | Autenticado | Flujo PayPal Sandbox + stock atómico |
| Pagos | `GET /api/payments/my` / `GET /api/payments` | Autenticado / `admin` | Historial de pagos |
| Pedidos | `GET /api/orders/my`, `GET /api/orders/:id` | Dueño / `admin` | Consulta de pedidos |
| Pedidos | `GET /api/orders/:orderId/download/:bookId` | Dueño (`paid`) / `admin` | Descarga protegida de e-book |
| Pedidos | `GET /api/orders`, `PATCH /api/orders/:id/status` | `admin` | Tablero Kanban + evento Socket.IO |
| Envíos | `GET /api/shipments/my` / `GET /api/shipments`, `PATCH /api/shipments/:id` | Autenticado / `admin` | Gestión de envíos y guías |

---

## 5. Informe de Pruebas y Resultados

### Pruebas Automatizadas Ejecutadas sobre Producción (Railway)
Ejecutadas contra `https://libroya-frontend-production.up.railway.app` y `https://libroya-backend-production.up.railway.app`:

| # | Caso de Prueba | Resultado |
|---|---|---|
| 1 | Frontend Next.js responde HTTP 200 | **PASS** |
| 2 | Backend `/api/health` responde `status: "ok"` (HTTP 200) | **PASS** |
| 3 | Catálogo público `/api/books` retorna libros activos (8 registros) | **PASS** |
| 4 | Búsqueda por autor `/api/books?search=Orwell` retorna *1984* | **PASS** |
| 5 | Login de cliente (`cliente@libroya.com`) emite JWT con rol `cliente` | **PASS** |
| 6 | Protección de rol: cliente recibe `403` en `GET /api/orders` | **PASS** |
| 7 | Validación de inventario rechaza compra de 999 unidades (`valid: false`) | **PASS** |
| 8 | Checkout de libro físico sin dirección es rechazado (`400`) | **PASS** |
| 9 | Login de administrador (`admin@libroya.com`) emite JWT con rol `admin` | **PASS** |
| 10 | Administrador accede a `/api/books/admin/all` y `/api/orders` (`200`) | **PASS** |

> **Nota sobre TestSprite:** La suite E2E sugerida para ejecutar en TestSprite contra `https://libroya-frontend-production.up.railway.app` cubre: registro/login, búsqueda y filtros de catálogo, regla de 1 licencia en e-books, checkout condicional + PayPal Sandbox, descarga de e-book, gestión CRUD de catálogo/stock y actualización en tiempo real Kanban → Mis Pedidos. *(Adjuntar reporte/capturas exportadas desde TestSprite tras ejecutar la corrida externa).*

### Defectos Detectados y Corregidos Durante el Desarrollo
1. **Conflicto de puerto local `4000` (`EADDRINUSE`)**: Otro proceso local ocupaba el puerto `4000`. Se reconfiguró el backend a `4001` y se actualizó `.env` del frontend.
2. **Bloqueo CORS / `helmet` en desarrollo multi-puerto**: `nodemon` no recargaba `.env` y `helmet` enviaba `Cross-Origin-Resource-Policy: same-origin`. Se desactivó `crossOriginResourcePolicy` en `server.js` y se agregó `http://localhost:3001` a `FRONTEND_URL`.
3. **E-books acumulaban múltiples unidades en carrito**: Se restringió `CartContext.tsx`, `BookCard.tsx`, `books/[id]/page.tsx` y `paymentController.js` a máximo **1 licencia** por libro electrónico.
4. **Socket.IO no notificaba al cliente al mover tarjeta Kanban**: `order.user` estaba populado como objeto, por lo que `order.user.toString()` no coincidía con la sala `user:<id>`. Se corrigió extrayendo `(order.user._id || order.user).toString()` en `socket.js`.
5. **Vista `/orders` para administrador mostraba controles de cliente**: Se adaptó `orders/page.tsx` para mostrar todos los pedidos con filtro de estado para `admin`, ocultando el botón de descarga de e-book y las burbujas de progreso de cliente.

### Limitaciones Conocidas
- **Almacenamiento de e-books**: Los archivos PDF se sirven desde el sistema de archivos local del backend (`storage/ebooks/sample-ebook.pdf`), por lo que cargas dinámicas de nuevos PDFs en producción requerirían un bucket S3/R2 o volumen persistente.
- **PayPal Sandbox**: Requiere cuentas de prueba (*Sandbox Buyer*) de PayPal para completar el flujo de pago en la ventana emergente.
- **Socket.IO en instancia única**: Funciona con un único contenedor en Railway; para escalamiento horizontal multi-réplica se requeriría un adaptador Redis.

---

## 6. Reflexión Individual (Colaboración IA + Equipo)

- **Qué generó la IA:**
  - Estructura completa del monorepo (`backend/` y `frontend/`), esquemas Mongoose, controladores REST, integración con PayPal Sandbox REST v2, servidor Socket.IO, componentes UI en Next.js + Tailwind CSS, tablero Kanban con Drag & Drop, archivos `railway.toml`, `PRD.md` y `README.md`.
- **Qué verificó el equipo:**
  - Pruebas manuales en navegador del catálogo, carrito con libros físicos y electrónicos, flujo de pago con PayPal Sandbox, verificación de actualización en tiempo real entre sesión Admin y sesión Cliente, y revisión visual de la vista de pedidos del administrador.
- **Decisiones tomadas manualmente:**
  - Provisión y credenciales de **MongoDB Atlas** y **PayPal Sandbox**.
  - Gestión de cuota de proyectos en **Railway** (eliminación de proyecto previo sin uso para habilitar el despliegue).
  - Ajustes de reglas de negocio y UX detectados en pruebas reales (límite de 1 licencia por e-book, vista limpia de historial para admin sin botón de descarga ni burbujas de seguimiento).
