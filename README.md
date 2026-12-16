# Server-Lookeo

API REST backend del proyecto intermodular **Lookeo** (DAM). Expone autenticación con JWT, gestión de usuarios y prendas sobre PostgreSQL.

Estado actual: servidor Express con autenticación JWT, gestión de usuarios y prendas.

---

## 👥 Equipo

| Nombre   | Rol            | GitHub                                     |
| -------- | -------------- | ------------------------------------------ |
| Samuel   | Desarrollador  | [@TheYinYan](https://github.com/TheYinYan) |
| Mari Paz | Desarrolladora | [@mpjmar](https://github.com/mpjmar)       |

> Los roles son orientativos y se pueden rotar durante el proyecto.

---


## 🧩 Repositorios del proyecto

| Repo | Descripción | Enlace |
|------|-------------|--------|
| **Principal** | Descripción del proyecto       | [Enlace](https://github.com/TheYinYan/Proyecto_Intermodular) |
| **Lookeo-Móvil** | App móvil                   | [Enlace](https://github.com/TheYinYan/Lookeo-Movil) |
| **Lookeo-Web** | App web                       | [Enlace](https://github.com/TheYinYan/Lookeo-Web) |
| _Server-Lookeo_| Servidor/API REST (este repo) | [Enlace](https://github.com/TheYinYan/Server-Lookeo)         |

## Stack

| Área | Tecnología |
|------|------------|
| Runtime | Node.js (ES modules) |
| Lenguaje | TypeScript |
| Framework | Express 5 |
| Base de datos | PostgreSQL 16 |
| ORM | Prisma 6 |
| Validación | Zod |
| Auth | JWT + bcrypt |
| Seguridad / logs | CORS, Morgan |
| Contenedores | Docker Compose (solo la BD) |
| Archivos | Multer + Cloudinary |

## Arquitectura

Organización modular por dominio: **routes → controller → service**.

```mermaid
flowchart LR
  Client[Cliente] --> Express[Express]
  Express --> Auth[modules/auth]
  Express --> Users[modules/users]
  Express --> Items[modules/items]
  Auth --> Prisma[Prisma]
  Users --> Prisma
  Items --> Prisma
  Items --> Cloudinary[Cloudinary]
  Users --> Cloudinary
  Prisma --> Postgres[(PostgreSQL)]
```

## Estructura del proyecto

```
Server-Lookeo/
├── docker-compose.yml                 # PostgreSQL (lookeo-db)
├── prisma/
│   ├── schema.prisma                  # Modelo User y Items
│   ├── seed.ts                        # Datos de prueba
│   └── migrations/                    # Migraciones de Prisma
├── src/                                
│   ├── index.ts                       # Arranque del servidor
│   ├── app.ts                         # Middlewares y montaje de rutas
│   ├── config/                        
│   │   ├── db.ts                      # Cliente Prisma
│   │   └── env.ts                     # Variables de entorno (Zod)
│   ├── middlewares/                    
│   │   ├── auth.ts                    # Middlewares de autenticación
│   │   ├── errorHandler.ts            # Manejo centralizado de errores
│   │   └── notFound.ts                # Middleware de ruta no encontrada
│   ├── modules/                        
│   │   ├── auth/                      
│   │   │   ├── auth.controller.ts     # Controlador de auth
│   │   │   ├── auth.routes.ts         # Rutas de auth
│   │   │   └── auth.service.ts        # Lógica de negocio para auth
│   │   ├── items/                     
│   │   │   ├── items.controller.ts    # Controlador de items
│   │   │   ├── items.routes.ts        # Rutas de items
│   │   │   ├── items.schema.ts        # Validaciones de items
│   │   │   └── items.service.ts       # Lógica de negocio para items
│   │   └── users/                     
│   │       ├── users.controller.ts    # Controlador de usuarios
│   │       ├── users.routes.ts        # Rutas de usuarios
│   │       ├── users.schema.ts        # Validaciones de usuarios
│   │       └── users.service.ts       # Lógica de negocio para usuarios
│   ├── types/
│   │   └── express.d.ts               # Tipado para Express
│   └── utils/
│       ├── AppError.ts                # Error personalizado
│       ├── getIdFromParams.ts         # Obtiene y valida IDs de params
│       └── getUserId.ts               # Función para obtener el ID del usuario
├── .gitignore                         # Ignorar node_modules, .env, dist, etc.
├── docker-compose.yml                 # PostgreSQL (lookeo-db)
├── package-lock.json                  # Lockfile de npm 
├── package.json                       # Dependencias y scripts
├── prisma.config.ts                   # Configuración de Prisma
├── tsconfig.json                      # Configuración de TypeScript
└── vercel.json                        # Configuración de despliegue en Vercel
```

## Requisitos

- Node.js y npm
- Docker (para PostgreSQL)

## Configuración

### 1. Base de datos

```bash
docker compose up -d
```

| Parámetro | Valor |
|-----------|-------|
| Contenedor | `lookeo-db` |
| Imagen | `postgres:16` |
| Puerto | `5432` |
| Usuario / contraseña | `postgres` / `postgres` |
| Base de datos | `lookeo` |

### 2. Variables de entorno

Crea un archivo `.env` en la raíz (no se versiona):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/lookeo"
JWT_SECRET="cambia-este-secreto-largo"
PORT=3000
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=10
NODE_ENV=development
CLOUDINARY_CLOUD_NAME="tu-cloud-name"
CLOUDINARY_API_KEY="tu-api-key"
CLOUDINARY_API_SECRET="tu-api-secret"
```

| Variable | Obligatoria | Default | Descripción |
|----------|-------------|---------|-------------|
| `DATABASE_URL` | Sí | — | Conexión a PostgreSQL |
| `JWT_SECRET` | Sí | — | Secreto JWT (mín. 16 caracteres) |
| `PORT` | No | `3000` | Puerto HTTP |
| `JWT_EXPIRES_IN` | No | `7d` | Caducidad del token |
| `BCRYPT_ROUNDS` | No | `10` | Coste de hash de contraseñas |
| `NODE_ENV` | No | `development` | `development` \| `production` \| `test` |
| `CLOUDINARY_CLOUD_NAME` | Sí para imágenes | — | Nombre del entorno de Cloudinary |
| `CLOUDINARY_API_KEY` | Sí para imágenes | — | API key de Cloudinary |
| `CLOUDINARY_API_SECRET` | Sí para imágenes | — | API secret de Cloudinary |

## Instalación y ejecución

```bash
npm install
npx prisma migrate dev
npx prisma generate
npm run dev
```

La API queda en `http://localhost:3000`.

### Scripts

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Desarrollo con hot reload (`tsx watch`) |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm start` | Ejecuta la build de producción |
| `npm test` | Ejecuta Jest; no hay actualmente un conjunto de pruebas configurado |

## API

### Health

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/health` | Comprueba que la API responde |

Ejemplo de respuesta:

```json
{ "status": "ok", "message": "Lookeo API funcionando" }
```

### Auth (`/api/auth`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/auth/register` | Registro (email, name, password ≥ 8). Devuelve usuario + JWT (`201`). `409` si el email ya existe |
| `POST` | `/api/auth/login` | Login. Devuelve usuario (sin hash) + JWT. `401` si las credenciales no son válidas |

**Registro**

```json
{
  "email": "user@example.com",
  "name": "Ana",
  "password": "password1"
}
```

**Login**

```json
{
  "email": "user@example.com",
  "password": "password1"
}
```

### Users (`/api/users`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/users` | Lista usuarios (sin `passwordHash`) |
| `GET` | `/api/users/:id` | Obtiene un usuario por id |
| `POST` | `/api/users/avatar` | Sube la imagen de avatar del usuario autenticado (`multipart/form-data`) |
| `PUT` | `/api/users/:id` | Actualiza `name`, `email` o `imageUrl` del usuario autenticado |
| `DELETE` | `/api/users/:id` | Elimina el usuario autenticado (`204`) |

**Actualizar**

```json
{
  "name": "Nuevo nombre",
  "email": "nuevo@example.com"
}
```

Las rutas de modificación y el avatar exigen `Authorization: Bearer <token>`. Solo se permite modificar o eliminar el usuario autenticado.

Para subir un avatar:

```bash
curl -X POST http://localhost:3000/api/users/avatar \
  -H "Authorization: Bearer <token>" \
  -F "avatar=@/ruta/a/avatar.jpg"
```

### Items (`/api/items`)

Todas las rutas de prendas exigen `Authorization: Bearer <token>`. Las prendas se filtran por el usuario autenticado.

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/items` | Lista las prendas del usuario |
| `GET` | `/api/items/:id` | Obtiene una prenda del usuario |
| `POST` | `/api/items` | Crea una prenda; admite JSON o `multipart/form-data` |
| `PUT` | `/api/items/:id` | Actualiza una prenda; admite JSON o `multipart/form-data` |
| `DELETE` | `/api/items/:id` | Elimina una prenda (`204`) |

**Crear con JSON**

```json
{
  "type": "Camiseta",
  "category": "Parte superior",
  "color": ["Negro"],
  "season": ["Primavera", "Otoño"],
  "style": ["Casual"],
  "imgUrl": ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
  "notes": "",
  "favorite": false
}
```

Las categorías válidas son `Parte superior`, `Parte inferior`, `Calzado` y `Complementos`. Las estaciones válidas son `Primavera`, `Verano`, `Otoño` e `Invierno`.

**Crear con imágenes**

```bash
curl -X POST http://localhost:3000/api/items \
  -H "Authorization: Bearer <token>" \
  -F 'data={"type":"Camiseta","category":"Parte superior","color":["Negro"],"season":["Primavera"],"style":["Casual"],"favorite":false}' \
  -F "images=@/ruta/a/prenda.jpg"
```

El multipart admite hasta 5 archivos JPEG, PNG o WEBP. El tamaño máximo de cada archivo es 10 MB.

## Modelo de datos

Entidades actuales en Prisma:

**User**

| Campo | Tipo | Notas |
|-------|------|-------|
| `id` | `Int` | PK, autoincrement |
| `email` | `String` | Único |
| `name` | `String` | |
| `passwordHash` | `String` | Hash bcrypt (no se expone en respuestas) |
| `createdAt` | `DateTime` | Por defecto `now()` |
| `imageUrl` | `String?` | URL del avatar en Cloudinary |
| `items` | `Item[]` | Prendas asociadas al usuario |

**Item**

| Campo | Tipo | Notas |
|-------|------|-------|
| `id` | `Int` | PK, autoincrement |
| `type` | `String` | Tipo de prenda |
| `category` | `String` | Parte superior, parte inferior, calzado o complementos |
| `color` | `String[]` | Colores |
| `season` | `String[]` | Estaciones |
| `style` | `String[]` | Estilos |
| `imgUrl` | `String[]` | URLs de imágenes |
| `notes` | `String?` | Notas opcionales |
| `favorite` | `Boolean` | Por defecto `false` |
| `createdAt` | `DateTime` | Por defecto `now()` |
| `userId` | `Int` | Usuario propietario |

## Licencia

ISC
