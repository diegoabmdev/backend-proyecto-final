# Backend — Marketplace

API REST para la plataforma de compra/venta. Construida con Node.js, Express 5 y PostgreSQL.

## Stack

| Capa | Tecnología |
|------|-----------|
| Runtime | Node.js |
| Framework | Express 5 |
| Base de datos | PostgreSQL (driver `pg`) |
| Autenticación | JWT (`jsonwebtoken`) + `bcrypt` |
| Logger | Morgan |
| Tests | Jest + Supertest |

## Requisitos previos

- Node.js 18+
- PostgreSQL 14+

## Instalación

```bash
npm install
```

## Variables de entorno

Crea un archivo `.env` en la raíz del backend:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=marketplace
DB_USER=postgres
DB_PASSWORD=tu_contraseña
JWT_SECRET=una_clave_secreta_larga
PORT=3000
```

Para tests, crea `.env.test` apuntando a una base de datos separada:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=marketplace_test
DB_USER=postgres
DB_PASSWORD=tu_contraseña
JWT_SECRET=clave_para_tests
```

## Base de datos

Ejecuta el script SQL para crear las tablas e índices:

```bash
psql -U postgres -d marketplace -f script.sql
```

Para cargar datos de prueba:

```bash
node seed.js
```

El seed crea 3 usuarios con contraseña `Test1234`:

| Email | Posts |
|-------|-------|
| ana@mail.com | Silla, Bicicleta, Microondas |
| bruno@mail.com | iPhone, Mesa, Caña de pescar |
| carla@mail.com | Laptop, Cámara, Raqueta, Librero |

## Comandos

```bash
npm run dev      # Servidor con hot-reload (nodemon)
npm start        # Servidor de producción
npm test         # Suite de tests
npm run lint     # Revisar estilo de código
npm run lint:fix # Corregir automáticamente
```

## Estructura

```
backend/
├── config/
│   ├── db.js          # Pool de conexiones pg
│   └── env.js         # Variables de entorno
├── routes/
│   ├── users.js       # POST /users, POST /login
│   ├── posts.js       # CRUD /posts
│   └── favorites.js   # CRUD /favorites
├── tests/
│   ├── users.test.js
│   ├── posts.test.js
│   └── favorites.test.js
├── consultas.js       # Todas las queries SQL
├── middlewares.js     # verifyToken, checkPostOwner, validateFields, errorHandler
├── index.js           # Punto de entrada
├── script.sql         # Schema + índices
└── seed.js            # Datos de prueba
```

## Endpoints

### Usuarios

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/users` | No | Registro de usuario |
| POST | `/login` | No | Login — devuelve `{ token, user }` |

### Posts

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/posts` | No | Listar posts (con filtros y paginación) |
| GET | `/posts/:id` | No | Detalle de un post |
| POST | `/posts` | Sí | Crear post |
| PUT | `/posts/:id` | Sí | Editar post (solo el dueño) |
| DELETE | `/posts/:id` | Sí | Eliminar post (solo el dueño) |

**Query params de `GET /posts`:**

| Param | Tipo | Descripción |
|-------|------|-------------|
| `search` | string | Filtra por título (búsqueda parcial) |
| `category` | string | Filtra por categoría exacta |
| `order` | `asc` \| `desc` | Ordena por precio |
| `user_id` | number | Filtra por usuario |
| `page` | number | Página (default: 1) |
| `limit` | number | Items por página (default: 10, máx: 50) |

**Respuesta de `GET /posts`:**
```json
{
  "posts": [...],
  "total": 25,
  "page": 1,
  "totalPages": 3
}
```

### Favoritos

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/favorites` | Sí | Favoritos del usuario autenticado |
| POST | `/favorites` | Sí | Agregar post a favoritos |
| DELETE | `/favorites/:id` | Sí | Quitar post de favoritos |

## Autenticación

Las rutas privadas requieren el header:

```
Authorization: Bearer <token>
```

El token se obtiene en `POST /login` y expira en 24 horas.

## Códigos de error

| Código | Significado |
|--------|-------------|
| 400 | Campos faltantes o formato inválido |
| 401 | Token ausente, inválido o expirado |
| 403 | El recurso pertenece a otro usuario |
| 404 | Recurso no encontrado |
| 409 | Recurso duplicado (email o favorito ya existe) |
| 500 | Error interno del servidor |
