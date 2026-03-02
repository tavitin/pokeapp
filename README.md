# PokeStack

API REST + frontend React con datos de los primeros 151 pokémon, extraídos desde PokeAPI y almacenados en PostgreSQL.

---

## Stack

| Tecnología | Por qué se eligió |
|---|---|
| Node.js + Express | Ecosistema maduro para APIs REST, fácil de estructurar en capas |
| PostgreSQL | Datos estructurados con schema fijo; mejor soporte para GROUP BY y queries analíticas que MongoDB |
| Prisma ORM | Genera cliente tipado desde el schema, `upsert` en una línea, no hay que escribir SQL manual |
| React + Recharts | Librería de gráficas declarativa que se integra bien con estado de React |
| Docker Compose | Levanta todo el stack con un comando en el orden correcto |

---

## Flujo de datos

```
┌──────────┐    ┌─────────────┐    ┌────────────┐    ┌─────────────┐    ┌──────────┐
│ PokeAPI  │───▶│  ETL        │───▶│ PostgreSQL │───▶│ Express API │───▶│  React   │
│ (REST)   │    │ (Node.js)   │    │ (Prisma)   │    │ (REST)      │    │ Frontend │
└──────────┘    └─────────────┘    └────────────┘    └─────────────┘    └──────────┘
```

El ETL corre primero, aplica el schema y carga los 151 pokémon. La API levanta cuando el ETL termina exitosamente.

---

## Estructura del proyecto

```
pokestack/
├── etl/
│   ├── Dockerfile
│   ├── package.json
│   └── index.js              # extract + transform + load en un archivo
├── api/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js             # punto de entrada
│   ├── app.js                # express + middlewares
│   ├── swagger.js            # configuración de Swagger
│   ├── routes/
│   │   └── pokemon.routes.js
│   ├── controllers/
│   │   └── pokemon.controller.js
│   ├── services/
│   │   └── pokemon.service.js
│   ├── middleware/
│   │   └── errorHandler.js
│   └── tests/
│       ├── jest.config.js
│       └── pokemon.test.js
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── App.css           # estilos globales y layout
│       ├── index.js
│       ├── components/
│       │   ├── PokemonCard.jsx
│       │   ├── PokemonCard.css
│       │   └── Charts.css
│       └── services/
│           └── api.js
├── prisma/
│   └── schema.prisma
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Cómo correr

### Opción A — Con Docker (recomendado)

#### Requisitos
- Docker Engine corriendo
- Docker Compose v2 — verificar con `docker compose version`
- Puertos **3001** y **3080** libres

#### Paso 1 — clonar el repositorio
```bash
git clone <url-del-repo>
cd pokestack
```

#### Paso 2 — levantar el stack
```bash
docker compose up --build
```

Este comando construye las imágenes y levanta 4 servicios en orden automático:

| # | Servicio | Qué hace |
|---|---|---|
| 1 | `postgres` | Inicia la base de datos y espera a estar lista |
| 2 | `etl` | Aplica el schema y carga los 151 pokémon desde PokeAPI |
| 3 | `api` | Levanta la API REST (arranca cuando el ETL termina) |
| 4 | `frontend` | Sirve la app React con nginx |

El primer build tarda ~5 minutos (descarga imágenes, instala dependencias). Los siguientes arranques son más rápidos.

#### Paso 3 — verificar que todo esté corriendo
```bash
docker compose ps
```

Resultado esperado:
```
NAME                   STATUS
pokestack-postgres-1   Up (healthy)
pokestack-etl-1        Exited (0)    ← correcto, el ETL termina solo
pokestack-api-1        Up
pokestack-frontend-1   Up
```

> **Si el frontend aparece como `Created` en vez de `Up`**, iniciarlo manualmente:
> ```bash
> docker start pokestack-frontend-1
> ```

#### Paso 4 — abrir en el navegador

| Qué | URL |
|---|---|
| App React (frontend) | http://localhost:3080 |
| API REST | http://localhost:3001/api/pokemon |
| Swagger UI | http://localhost:3001/api-docs |
| Health check | http://localhost:3001/health |

#### Detener el stack
```bash
# detener sin borrar datos
docker compose down

# detener y borrar la base de datos
docker compose down -v
```

---

### Opción B — Sin Docker (manual)

#### Requisitos
- Node.js 18+
- PostgreSQL corriendo localmente con una base de datos `pokestack`

#### Paso 1 — configurar variables de entorno
```bash
cp .env.example .env
```
Editá `.env` si tu PostgreSQL usa usuario, contraseña o puerto diferente al default.

#### Paso 2 — ETL: crear el schema y cargar los pokémon
```bash
cd etl
npm install
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pokestack \
  npx prisma db push --schema=../prisma/schema.prisma
node index.js
```
Esperá hasta ver: `✅ Done: 151 pokemon loaded`

#### Paso 3 — API
```bash
cd ../api
npm install
npx prisma generate --schema=../prisma/schema.prisma
node server.js
```
Debe imprimir: `🚀 API running on http://localhost:3001`

#### Paso 4 — Frontend
```bash
cd ../frontend
npm install
REACT_APP_API_URL=http://localhost:3001 npm start
```
Abre automáticamente en http://localhost:3000

---

## Tests

Los tests usan mocks de Prisma, no necesitan base de datos.

```bash
cd api
npm install
npm test
```

4 tests que corren:
- `GET /health` → 200 + `{ status: "ok" }`
- `GET /api/pokemon` → 200 + array en `data`
- `GET /api/pokemon/9999` → 404
- `GET /api/pokemon/abc` → 400 ID inválido

---

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/pokemon` | Lista todos; acepta `?type=fire` para filtrar |
| GET | `/api/pokemon/:id` | Detalle por ID (400 si no es número, 404 si no existe) |
| GET | `/api/pokemon/stats/types` | Conteo de pokémon agrupado por tipo |
| GET | `/api/pokemon/stats/top-attack` | Top 10 pokémon con mayor ataque |
| GET | `/api-docs` | Swagger UI con todos los endpoints documentados |

---

## Variables de entorno

Todas tienen valores por defecto en `docker-compose.yml`. Solo es necesario crear `.env` si querés cambiarlos.

| Variable | Descripción | Default |
|---|---|---|
| `POSTGRES_DB` | Nombre de la base de datos | `pokestack` |
| `POSTGRES_USER` | Usuario de PostgreSQL | `postgres` |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL | `postgres` |
| `DATABASE_URL` | URL de conexión usada por Prisma | construida de las 3 anteriores |

---

## Solución de problemas

**El ETL cargó menos de 151 pokémon**

Ocurre por DNS intermitente al llamar a PokeAPI. El ETL usa `upsert`, es seguro re-ejecutarlo sin duplicar datos:
```bash
docker compose run --rm etl
```

**Ver logs de un servicio**
```bash
docker compose logs etl       # ver cuántos pokémon se cargaron
docker compose logs api       # ver si la API levantó
docker compose logs frontend  # ver si nginx está sirviendo
```

**Conflicto de puertos**

Si el puerto 3001 o 3080 está ocupado en tu máquina:
```bash
# ver qué proceso usa el puerto
ss -tlnp | grep :3001
ss -tlnp | grep :3080
```
Editá `docker-compose.yml` y cambiá el puerto del host (el primer número en `"3001:3001"`).

---

## Decisiones técnicas

**PostgreSQL vs MongoDB** — Los pokémon tienen schema fijo: siempre los mismos campos, siempre números enteros. No hay ventaja en un esquema flexible. PostgreSQL resuelve las queries de estadísticas con `GROUP BY` nativo sin mapeo adicional en la aplicación.

**Prisma vs queries crudas** — `prisma db push` aplica el schema sin escribir SQL. `upsert` en el ETL es una línea. El cliente generado tiene autocompletado, lo que reduce errores de typo en nombres de campos.

**ETL en un solo archivo** — Para un script de carga que se ejecuta una sola vez, dividir en módulos añade indirección sin beneficio real. Si el ETL creciera (transformaciones complejas, múltiples fuentes), ahí tendría sentido modularizar.
