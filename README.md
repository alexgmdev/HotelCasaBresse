# Hotel Casa Bresse - Guía de ejecución local y opción Docker

Esta guía deja un flujo claro para levantar **backend**, **frontend** y **PostgreSQL** sin repetir los problemas de conexión, migraciones o variables de entorno que ya aparecieron durante la configuración.[1][2]

## Estructura esperada

```text
Hotel Casa bresse/
├── Backend/
└── Frontend/
```

## Requisitos

- Node.js 22 o compatible con el proyecto.[1]
- Docker Desktop instalado y corriendo, al menos para PostgreSQL.[1]
- npm disponible.
- Puerto `4000` libre para backend.
- Puerto `3000` libre para frontend.
- Puerto `5432` libre para PostgreSQL.

## Variables de entorno

### Backend `.env`

Crear `Backend/.env` con una configuración equivalente a esta:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/casa_bresse?schema=public"
NODE_ENV=development
PORT=4000
JWT_SECRET="change_this_to_a_long_random_secret"
JWT_EXPIRES_IN="1h"
JWT_REFRESH_EXPIRES_IN="7d"
BCRYPT_SALT_ROUNDS=10
CORS_ORIGIN="http://localhost:3000"
RATE_LIMIT_TTL=60
RATE_LIMIT_LIMIT=100
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
EXCHANGE_RATE_API_KEY=""
WOMPI_PUBLIC_KEY=""
WOMPI_PRIVATE_KEY=""
WOMPI_EVENTS_SECRET=""
WOMPI_INTEGRITY_SECRET=""
```

### Regla importante sobre `DATABASE_URL`

Si el backend corre **directamente en Windows**, `DATABASE_URL` debe usar `localhost`. `host.docker.internal` solo debe usarse si el backend corre dentro de Docker; esa fue la causa principal del error inicial de Prisma con `P1001`.[1][2]

### Frontend `.env.local`

Crear `Frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
```

## Flujo recomendado de arranque local

## 1. Levantar PostgreSQL

Si ya existe un contenedor para Postgres, se puede iniciar con Docker Desktop o con Docker CLI. Un ejemplo típico:

```bash
docker ps
```

Si no está corriendo, iniciar el contenedor o usar Docker Compose. El backend debe poder conectarse a `localhost:5432`.[1]

Verificar que Postgres esté arriba:

```bash
docker ps
```

Debe verse algo como `0.0.0.0:5432->5432/tcp`.[1]

## 2. Backend

Entrar a la carpeta:

```bash
cd Backend
```

Instalar dependencias:

```bash
npm install
```

Generar cliente Prisma:

```bash
npx prisma generate
```

Aplicar migraciones:

```bash
npx prisma migrate deploy
```

En desarrollo también puede usarse:

```bash
npx prisma migrate dev
```

Prisma recomienda `migrate dev` para desarrollo y `migrate deploy` para despliegues o bases ya preparadas.[2]

Cargar datos semilla:

```bash
npx prisma db seed
```

Iniciar backend:

```bash
npm run start:dev
```

### Checklist rápido del backend

- `.env` existe y `DATABASE_URL` apunta a `localhost:5432`.
- Docker Desktop está corriendo.
- PostgreSQL está arriba.
- Prisma migró sin errores.
- El seed corrió sin errores.
- NestJS arranca en `http://localhost:4000`.

## 3. Frontend

Abrir otra terminal y entrar a la carpeta:

```bash
cd Frontend
```

Instalar dependencias:

```bash
npm install
```

Verificar `Frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
```

Iniciar frontend:

```bash
npm run dev
```

Abrir:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`

## Validaciones útiles después de arrancar

### Backend

Probar un endpoint público, por ejemplo:

```text
GET http://localhost:4000/api/v1/rooms
```

Si responde, la API, Prisma y PostgreSQL ya están conectados correctamente.

### Frontend

Abrir la home pública y verificar que pueda consumir la API definida en `NEXT_PUBLIC_API_BASE_URL`.

## Problemas comunes y solución

### Error `P1001: Can't reach database server`

Causa típica: `DATABASE_URL` usando `host.docker.internal` mientras el backend corre nativo en Windows. La corrección es usar `localhost`.[2]

### Error `P1003: Database does not exist`

Causa típica: el servidor Postgres existe pero la base `casa_bresse` no estaba creada o aún no se habían aplicado migraciones. La solución es crear la base si hace falta y luego correr migraciones.[2]

### Prisma muestra `Prisma config detected, skipping environment variable loading`

Ese mensaje no es un error si `prisma.config.ts` ya tiene `import 'dotenv/config';`. En ese caso Prisma usa esa carga manual de variables y no la carga automática interna.[2]

### Warning sobre `package.json#prisma` deprecado

No bloquea la ejecución, pero conviene eliminar esa configuración duplicada más adelante y dejar solo `prisma.config.ts`, porque Prisma avisa que esa ruta será removida en Prisma 7.[2]

## Orden correcto cada vez que clones el proyecto

### Backend

```bash
cd Backend
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

## ¿Se puede meter todo en Docker?

Sí, y de hecho **sí vale la pena** si quieres que al clonar el repositorio el arranque sea más predecible. Docker no elimina todos los problemas, pero sí reduce mucho las diferencias entre máquinas, sobre todo en PostgreSQL, Node y variables de entorno.[1][2]

## Recomendación realista

La mejor opción para este proyecto es una estrategia en dos niveles:

- **Nivel 1, inmediato:** Dockerizar PostgreSQL y documentar backend/frontend nativos. Es lo más simple para desarrollo diario.
- **Nivel 2, recomendado para compartir el repo:** agregar `docker-compose.yml` para **frontend + backend + db** y dejar un único comando de arranque.

Eso facilita el onboarding cuando alguien hace clone, porque el entorno deja de depender tanto de la máquina local.[1]

## Propuesta de arquitectura Docker

```text
repo-root/
├── docker-compose.yml
├── Backend/
│   ├── Dockerfile
│   └── .dockerignore
└── Frontend/
    ├── Dockerfile
    └── .dockerignore
```

## Servicios sugeridos

### `db`
- Imagen `postgres:16`
- Puerto `5432:5432`
- Volumen persistente
- Variables `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`

### `backend`
- Build desde `./Backend`
- Puerto `4000:4000`
- Variable `DATABASE_URL` apuntando a `db:5432`, no a `localhost`
- Comando que espere la base y luego ejecute migraciones + arranque

### `frontend`
- Build desde `./Frontend`
- Puerto `3000:3000`
- `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1` para navegador local

## Punto crítico de Docker

Cuando todo corre dentro de Docker:

- **backend → db** debe usar `db:5432`
- **navegador → backend** sigue usando `localhost:4000`

Esa diferencia confunde mucho al principio. Dentro de la red Docker se usan nombres de servicio; fuera de Docker se usan puertos publicados al host.[1]

## Comando ideal futuro

La meta sería que, después de hacer clone, solo necesites algo como:

```bash
docker compose up --build
```

Y con eso tengas:
- Postgres arriba
- Backend arriba
- Frontend arriba
- Variables y red consistentes

## Recomendación final

Sí, vale la pena dockerizar ambas carpetas, pero no como parche improvisado. Conviene hacerlo bien, con:

- `docker-compose.yml`
- `Dockerfile` para backend
- `Dockerfile` para frontend
- `.env.example` para ambos
- un README corto con comandos únicos

Si se hace así, el proyecto queda mucho más fácil de clonar, ejecutar y compartir sin repetir el problema de `DATABASE_URL`, migraciones o puertos.[1][2]