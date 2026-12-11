El Rincón del Buen Sabor — Sistema de Gestión y Generación de Menús

Aplicación web full-stack desarrollada con Nuxt 3, Nitro (JavaScript puro) y PostgreSQL (Supabase) para administrar el catálogo gastronómico de un restaurante, generar opciones de menú balanceadas bajo reglas de negocio específicas y visualizar reportes en tiempo real de la oferta disponible.

Funcionalidades Principales

1. Gestión de Platos (CRUD Completo) — /

Registro y edición: Permite crear y actualizar platos indicando su nombre, tipo (Sopa o Segundo) y proteína asociada.

Validación de duplicados: Impide registrar o modificar un plato si ya existe otro con el mismo nombre y la misma proteína (HTTP 409).

Listado y eliminación: Muestra el catálogo completo desde PostgreSQL con opciones para editar o eliminar registros de forma segura.

2. Generador Inteligente de Menús — /generar-menu

Permite seleccionar 3 proteínas diferentes y genera automáticamente 3 opciones de menú (cada una compuesta por 1 sopa y 2 segundos) aplicando las siguientes reglas de negocio:

Sin repetición de platos: Utiliza un control en memoria (Set) para garantizar que ningún plato se repita entre Menú 1, Menú 2 y Menú 3 dentro de una misma generación.

Cobertura de proteínas: Cada menú integra las 3 proteínas seleccionadas, variando su orden mediante el algoritmo de barajado Fisher–Yates.

Excepción Albacora: Si se selecciona Albacora, las 3 opciones incluyen Encebollado como sopa y distribuyen las otras 2 proteínas entre los segundos.

Excepción Tilapia: Garantiza que la Tilapia tenga presencia en los 3 menús generados reutilizando opciones disponibles si es necesario.

3. Reporte de Oferta Gastronómica — /reporte

Análisis en tiempo real desde PostgreSQL: Consulta directamente la base de datos mediante agrupaciones (GROUP BY, COUNT, CASE WHEN) para calcular el total de platos, sopas, segundos y la proteína con mayor variedad.

Filtros y visualización: Permite filtrar por categoría de proteína y muestra barras visuales con el porcentaje de participación.

Exportación: Permite descargar los datos en formato CSV (compatible con Excel) e imprimir / guardar en PDF.

Arquitectura del Proyecto (MVC en Nuxt)

El proyecto sigue una separación clara de responsabilidades:

Modelo (Datos y Persistencia): Base de datos relacional en PostgreSQL / Supabase (platos, tipos_plato, proteinas, categorias_proteina) y pool de conexiones en server/utils/db.js.

Controlador (API REST en Nitro): Endpoints en JavaScript puro (.js) dentro de server/api/ que validan entradas, ejecutan consultas parametrizadas ($1, $2, ...) y manejan errores HTTP.

Vista (Interfaz Reactiva): Páginas de Vue/Nuxt dentro de pages/ con <script setup> y estilos encapsulados (<style scoped>).

├── pages/
│   ├── index.vue            # CRUD principal de platos
│   ├── generar-menu.vue     # Generador de 3 menús aleatorios con reglas
│   └── reporte.vue          # Reporte estadístico desde PostgreSQL + CSV/PDF
├── server/
│   ├── api/
│   │   ├── platos.get.js          # GET /api/platos (Listar platos)
│   │   ├── platos.post.js         # POST /api/platos (Crear plato)
│   │   ├── platos/
│   │   │   ├── [id].put.js        # PUT /api/platos/:id (Actualizar plato)
│   │   │   └── [id].delete.js     # DELETE /api/platos/:id (Eliminar plato)
│   │   └── reportes/
│   │       └── resumen.get.js     # GET /api/reportes/resumen (Consulta agregada)
│   └── utils/
│       └── db.js                  # Configuración del Pool de PostgreSQL (pg)
├── nuxt.config.ts
└── package.json



Tecnologías Utilizadas

Frontend: Vue 3, Nuxt 3, CSS3 (<style scoped>, @media queries).

Backend: Node.js, Nitro Server Routes (JavaScript ES Modules), pg (node-postgres).

Base de Datos: PostgreSQL alojado en Supabase (Transaction Pooler).

Despliegue y Gestión: Vercel (Hosting & CI/CD), GitHub y Jira.

Instalación y Ejecución Local

Clonar el repositorio:

git clone <URL_DE_TU_REPOSITORIO>
cd <NOMBRE_DE_LA_CARPETA>



Instalar dependencias:

npm install



Configurar variables de entorno:
Crea un archivo .env en la raíz del proyecto con tu cadena de conexión de PostgreSQL / Supabase:

DATABASE_URL="postgresql://usuario:contraseña@host:6543/postgres"



Iniciar el servidor de desarrollo:

npm run dev



La aplicación estará disponible en http://localhost:3000.

Despliegue en Vercel

URL de producción: https://rinconbuensabor.vercel.app
