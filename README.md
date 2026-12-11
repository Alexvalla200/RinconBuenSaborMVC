# El Rincón del Buen Sabor — Core MVC

Sistema web desarrollado con **Nuxt**, **Nitro** (Server Routes en JavaScript puro) y **PostgreSQL / Supabase** para la administración del catálogo de platos, generación automática de menús y consulta de reportes.

## Enlaces del Proyecto

* **Repositorio Git:** [https://github.com/Alexvalla200/RinconBuenSaborMVC.git](https://github.com/Alexvalla200/RinconBuenSaborMVC.git)
* **Deploy en Vercel:** [https://rinconbuensabor.vercel.app](https://rinconbuensabor.vercel.app)

## Arquitectura y Enfoque Técnico

El proyecto sigue un enfoque **MVC (Modelo - Vista - Controlador)** adaptado a una arquitectura full-stack con Nuxt y Nitro:

* **Vista (Frontend en Nuxt / Vue):** Páginas reactivas en `pages/` (`index.vue`, `generar-menu.vue` y `reporte.vue`) encargadas de la interacción con el usuario, filtros, validación visual y presentación de datos.
* **Controlador / API (Backend en Nitro con JS puro):** Endpoints en `server/api/` que reciben peticiones HTTP, validan datos de entrada, controlan códigos de estado (`400`, `404`, `409`, `500`) y coordinan las operaciones sobre la base de datos.
* **Modelo / Persistencia (PostgreSQL / Supabase):** Tablas relacionales (`platos`, `tipos_plato`, `proteinas`, `categorias_proteina`) gestionadas mediante `pg` con consultas parametrizadas (`$1`, `$2`, ...) para prevenir inyección SQL.

## Estructura de Carpetas (`rincon-core-mvc`)

```text
rincon-core-mvc/
├── pages/
│   ├── index.vue                  # CRUD completo de platos
│   ├── generar-menu.vue           # Generador de menús por proteínas
│   └── reporte.vue                # Reporte de platos por proteína, CSV e impresión
├── server/
│   ├── utils/
│   │   └── db.js                  # Pool de conexiones PostgreSQL con SSL
│   └── api/
│       ├── platos.get.js          # Listar platos con JOINs
│       ├── platos.post.js         # Crear plato y validar duplicados
│       ├── platos/
│       │   ├── [id].put.js        # Actualizar plato por ID
│       │   └── [id].delete.js     # Eliminar plato por ID
│       └── reportes/
│           └── resumen.get.js     # Agregaciones SQL por proteína y tipo
└── README.md
```

## Referencia de Módulos y Endpoints

* **`server/utils/db.js`:** Crea y reutiliza el `Pool` de conexiones de `pg` mediante `getDbPool()`, leyendo `DATABASE_URL` y configurando `ssl: { rejectUnauthorized: false }` para entornos en la nube.
* **`server/api/platos.get.js`:** Atiende `GET /api/platos` consultando `platos` junto con `tipos_plato`, `proteinas` y `categorias_proteina` ordenados por `id DESC`.
* **`server/api/platos.post.js`:** Atiende `POST /api/platos`; limpia y valida `nombre`, `tipo_id` y `proteina_id` (`400`), evita duplicados por nombre y proteína (`409` / código `23505`) e inserta con `RETURNING`.
* **`server/api/platos/[id].put.js`:** Atiende `PUT /api/platos/:id`; valida parámetros (`400`), verifica que no colisione con otro registro (`409`), actualiza con `UPDATE ... RETURNING` y responde `404` si el ID no existe.
* **`server/api/platos/[id].delete.js`:** Atiende `DELETE /api/platos/:id`; valida que el ID sea numérico (`400`), ejecuta `DELETE FROM platos WHERE id = $1 RETURNING id` y devuelve `404` si no se encuentra el registro.
* **`server/api/reportes/resumen.get.js`:** Atiende `GET /api/reportes/resumen` ejecutando consultas con `GROUP BY`, `COUNT`, `LEFT JOIN` y `CASE WHEN` para obtener totales generales y desglose por proteína, categoría y tipo de plato.

## Funcionalidades Principales

1. **Gestión CRUD de Platos (`/`)**
   * Registro, listado, edición y eliminación de platos persistidos en PostgreSQL.
   * Validación de campos obligatorios y prevención de registros duplicados.
2. **Generador de Menús (`/generar-menu`)**
   * Selección de 3 proteínas distintas para construir opciones de menú con sopas y segundos sin repetir platos.
   * Aplicación de reglas específicas de negocio para **Albacora** y **Tilapia**, apoyándose en mezcla aleatoria tipo Fisher-Yates (`mezclar`).
3. **Reporte de Platos (`/reporte`)**
   * Indicadores generales (KPIs), proteína líder y tabla con cantidad de sopas, segundos, total y porcentaje de participación.
   * Filtro por categoría, exportación a archivo `.csv` compatible con Excel y vista limpia para impresión o guardar como PDF.

## Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto para desarrollo local y configura la misma variable en el panel de despliegue:

```env
DATABASE_URL=postgresql://usuario:contraseña@host:6543/postgres
```

## Ejecución en Local

```bash
npm install
npm run dev
```

Para compilar y verificar el build de producción:

```bash
npm run build
```

## Deploy

[https://rinconbuensabor.vercel.app](https://rinconbuensabor.vercel.app)
