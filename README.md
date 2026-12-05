# LibroYa — E-Commerce de Libros Físicos y Electrónicos

Aplicación full-stack desacoplada en **frontend** (Next.js App Router) y **backend** (Node.js + Express + Socket.IO + Mongoose), lista para desplegarse de forma independiente en **Railway**.

## Estructura del Proyecto

- `backend/`: API REST, autenticación JWT con roles (`cliente`, `admin`), integración con PayPal Sandbox, validación atómica de stock, descarga de e-books y WebSockets con Socket.IO.
- `frontend/`: Tienda online en Next.js (App Router + TypeScript + Tailwind CSS) con catálogo, carrito, checkout PayPal Sandbox, seguimiento en tiempo real y dashboard administrativo con tablero Kanban.

## Configuración Local

1. **Backend**:
   - Copia las variables de `backend/.env.example` en `backend/.env` y completa `MONGODB_URI`, `JWT_SECRET`, `PAYPAL_CLIENT_ID` y `PAYPAL_CLIENT_SECRET`.
   - Instala dependencias y ejecuta el seed inicial:
     ```bash
     cd backend
     npm install
     npm run seed
     npm run dev
     ```
2. **Frontend**:
   - Copia las variables de `frontend/.env.example` en `frontend/.env` (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL`, `NEXT_PUBLIC_PAYPAL_CLIENT_ID`).
   - Instala dependencias y arranca en desarrollo:
     ```bash
     cd frontend
     npm install
     npm run dev
     ```

## Despliegue Independiente en Railway

1. Crea un proyecto en Railway y añade **dos servicios** desde el mismo repositorio:
   - **Servicio Backend**: Root Directory = `backend` (usa `backend/railway.toml` con healthcheck `/api/health`). Configura `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` (URL pública del frontend en Railway), `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` y `PAYPAL_API_BASE`.
   - **Servicio Frontend**: Root Directory = `frontend` (usa `frontend/railway.toml`). Configura `NEXT_PUBLIC_API_URL` (ej. `https://tu-backend.up.railway.app/api`), `NEXT_PUBLIC_SOCKET_URL` (ej. `https://tu-backend.up.railway.app`) y `NEXT_PUBLIC_PAYPAL_CLIENT_ID`.
