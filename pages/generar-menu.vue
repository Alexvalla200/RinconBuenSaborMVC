<template>
  <div class="pagina-menu">
    <nav class="barra-nav">
      <NuxtLink to="/" class="nav-link">
        Ingresar Platos
      </NuxtLink>
      <NuxtLink to="/generar-menu" class="nav-link nav-link--activo">
        Generar Menús
      </NuxtLink>
    </nav>

    <div class="tarjeta-generador">
      <h1 class="titulo">Generador de Menú</h1>
      <p class="subtitulo">
        Selecciona 3 proteínas diferentes: cada menú incluye 1 sopa y 2 segundos cubriendo las 3 proteínas sin repetir platos.
      </p>

      <div class="fila-selectores">
        <div class="campo-select">
          <label for="prot-1">Proteína 1</label>
          <select id="prot-1" v-model="proteina1">
            <option value="">- Seleccionar -</option>
            <option
              v-for="prot in opcionesProteina1"
              :key="prot.id"
              :value="prot.id"
            >
              {{ prot.nombre }}
            </option>
          </select>
        </div>

        <div class="campo-select">
          <label for="prot-2">Proteína 2</label>
          <select id="prot-2" v-model="proteina2">
            <option value="">- Seleccionar -</option>
            <option
              v-for="prot in opcionesProteina2"
              :key="prot.id"
              :value="prot.id"
            >
              {{ prot.nombre }}
            </option>
          </select>
        </div>

        <div class="campo-select">
          <label for="prot-3">Proteína 3</label>
          <select id="prot-3" v-model="proteina3">
            <option value="">- Seleccionar -</option>
            <option
              v-for="prot in opcionesProteina3"
              :key="prot.id"
              :value="prot.id"
            >
              {{ prot.nombre }}
            </option>
          </select>
        </div>
      </div>

      <p v-if="mensajeError" class="mensaje-error">{{ mensajeError }}</p>
      <p v-if="mensajeAviso" class="mensaje-aviso">{{ mensajeAviso }}</p>

      <button
        type="button"
        class="btn-generar"
        :disabled="cargandoPlatos"
        @click="generarMenusAleatorios"
      >
        {{ cargandoPlatos ? 'Cargando platos...' : 'Generar Menú Aleatorio' }}
      </button>

      <div class="grid-resultados">
        <div
          v-for="(menu, idx) in menusGenerados"
          :key="idx"
          class="caja-menu"
        >
          <div class="caja-titulo">Menú {{ idx + 1 }}</div>

          <template v-if="generado">
            <!-- Sopa -->
            <div class="bloque-plato">
              <span class="etiqueta-tipo etiqueta-sopa">Sopa</span>
              <template v-if="menu.sopa">
                <div class="plato-nombre">{{ menu.sopa.nombre }}</div>
                <div class="plato-meta">{{ menu.sopa.proteina }}</div>
              </template>
              <div v-else class="sin-plato">
                Sin sopa disponible ({{ menu.proteinaSopaNombre }})
              </div>
            </div>

            <div class="divisor" />

            <!-- Segundo 1 -->
            <div class="bloque-plato">
              <span class="etiqueta-tipo etiqueta-segundo">Segundo 1</span>
              <template v-if="menu.segundo1">
                <div class="plato-nombre">{{ menu.segundo1.nombre }}</div>
                <div class="plato-meta">{{ menu.segundo1.proteina }}</div>
              </template>
              <div v-else class="sin-plato">
                Sin segundo disponible ({{ menu.proteinaSeg1Nombre }})
              </div>
            </div>

            <div class="divisor" />

            <!-- Segundo 2 -->
            <div class="bloque-plato">
              <span class="etiqueta-tipo etiqueta-segundo">Segundo 2</span>
              <template v-if="menu.segundo2">
                <div class="plato-nombre">{{ menu.segundo2.nombre }}</div>
                <div class="plato-meta">{{ menu.segundo2.proteina }}</div>
              </template>
              <div v-else class="sin-plato">
                Sin segundo disponible ({{ menu.proteinaSeg2Nombre }})
              </div>
            </div>
          </template>

          <div v-else class="esperando">Esperando generación...</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const platosDb = ref([])
const cargandoPlatos = ref(false)
const mensajeError = ref('')
const mensajeAviso = ref('')
const generado = ref(false)

const proteina1 = ref('')
const proteina2 = ref('')
const proteina3 = ref('')

const crearMenusVacios = () => [
  { sopa: null, segundo1: null, segundo2: null, proteinaSopaNombre: '', proteinaSeg1Nombre: '', proteinaSeg2Nombre: '' },
  { sopa: null, segundo1: null, segundo2: null, proteinaSopaNombre: '', proteinaSeg1Nombre: '', proteinaSeg2Nombre: '' },
  { sopa: null, segundo1: null, segundo2: null, proteinaSopaNombre: '', proteinaSeg1Nombre: '', proteinaSeg2Nombre: '' }
]

const menusGenerados = ref(crearMenusVacios())

const catalogoBase = [
  { id: 1, nombre: 'Res' },
  { id: 2, nombre: 'Cerdo' },
  { id: 3, nombre: 'Pollo' },
  { id: 4, nombre: 'Tilapia' },
  { id: 5, nombre: 'Albacora' },
  { id: 6, nombre: 'Camarón' },
  { id: 7, nombre: 'Cuero' },
  { id: 8, nombre: 'Pata' },
  { id: 9, nombre: 'Queso' },
  { id: 10, nombre: 'Hígado' },
  { id: 11, nombre: 'Milanesa' }
]

const todasLasProteinas = computed(() => {
  const mapa = new Map()
  for (const item of catalogoBase) {
    mapa.set(Number(item.id), { id: Number(item.id), nombre: item.nombre })
  }
  for (const plato of platosDb.value) {
    if (plato.proteina_id && plato.proteina) {
      mapa.set(Number(plato.proteina_id), {
        id: Number(plato.proteina_id),
        nombre: plato.proteina
      })
    }
  }
  return Array.from(mapa.values()).sort((a, b) => a.id - b.id)
})

const opcionesProteina1 = computed(() =>
  todasLasProteinas.value.filter(
    (p) => p.id !== Number(proteina2.value) && p.id !== Number(proteina3.value)
  )
)

const opcionesProteina2 = computed(() =>
  todasLasProteinas.value.filter(
    (p) => p.id !== Number(proteina1.value) && p.id !== Number(proteina3.value)
  )
)

const opcionesProteina3 = computed(() =>
  todasLasProteinas.value.filter(
    (p) => p.id !== Number(proteina1.value) && p.id !== Number(proteina2.value)
  )
)

const obtenerNombreProteina = (id) => {
  const encontrada = todasLasProteinas.value.find((p) => p.id === Number(id))
  return encontrada ? encontrada.nombre : ''
}

const esAlbacora = (id) =>
  Number(id) === 5 || obtenerNombreProteina(id).toLowerCase() === 'albacora'

const esTilapia = (id) =>
  Number(id) === 4 || obtenerNombreProteina(id).toLowerCase() === 'tilapia'

const esSopaPlato = (plato) =>
  Number(plato.tipo_id) === 1 || String(plato.tipo).toLowerCase() === 'sopa'

const cargarPlatos = async () => {
  cargandoPlatos.value = true
  try {
    const res = await $fetch('/api/platos')
    if (res?.success && Array.isArray(res.platos)) {
      platosDb.value = res.platos
    }
  } catch (error) {
    console.error('Error al cargar platos:', error)
    mensajeError.value = 'No se pudieron cargar los platos desde la base de datos.'
  } finally {
    cargandoPlatos.value = false
  }
}

const mezclar = (lista) => {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

const sacarPlatoPorProteinaYTipo = (proteinaId, tipoObjetivo, usadosIds, permitirReutilizar = false) => {
  const todosDelTipo = platosDb.value.filter((p) => {
    if (Number(p.proteina_id) !== Number(proteinaId)) return false
    const esSopa = esSopaPlato(p)
    return tipoObjetivo === 'sopa' ? esSopa : !esSopa
  })

  if (!todosDelTipo.length) return null

  const sinUsar = todosDelTipo.filter((p) => !usadosIds.has(Number(p.id)))
  const pool = sinUsar.length ? sinUsar : (permitirReutilizar ? todosDelTipo : [])

  if (!pool.length) return null

  const elegido = pool[Math.floor(Math.random() * pool.length)]
  usadosIds.add(Number(elegido.id))
  return elegido
}

// Busca el plato Encebollado en la BD o devuelve el objeto fijo de Albacora
const obtenerEncebollado = (albacoraId) => {
  const enBd = platosDb.value.find(
    (p) =>
      String(p.nombre).toLowerCase().includes('encebollado') ||
      (Number(p.proteina_id) === Number(albacoraId) && esSopaPlato(p))
  )
  if (enBd) return enBd

  return {
    id: 'encebollado-fijo',
    nombre: 'Encebollado',
    tipo: 'Sopa',
    proteina_id: albacoraId,
    proteina: 'Albacora'
  }
}

const generarMenusAleatorios = () => {
  mensajeError.value = ''
  mensajeAviso.value = ''

  const idsSeleccionados = [proteina1.value, proteina2.value, proteina3.value]
    .filter((v) => v !== '')
    .map(Number)

  if (idsSeleccionados.length < 3) {
    mensajeError.value = 'Selecciona las 3 proteínas diferentes antes de generar los menús.'
    return
  }

  if (new Set(idsSeleccionados).size < 3) {
    mensajeError.value = 'Las 3 proteínas deben ser diferentes.'
    return
  }

  const albacoraId = idsSeleccionados.find((id) => esAlbacora(id))
  const tilapiaId = idsSeleccionados.find((id) => esTilapia(id))

  const platosUsados = new Set()
  const nuevosMenus = []
  let huboIncompletos = false

  for (let i = 0; i < 3; i++) {
    // EXCEPCIÓN 1: Si se escoge Albacora, la sopa es obligatoriamente Encebollado en los 3 menús
    if (albacoraId !== undefined) {
      const sopaEncebollado = obtenerEncebollado(albacoraId)
      const otrasDosProteinas = mezclar(idsSeleccionados.filter((id) => id !== albacoraId))
      const [protSeg1, protSeg2] = otrasDosProteinas

      // Si una de las otras dos proteínas es Tilapia, permitimos reutilizar plato de Tilapia
      // solo si hay menos de 3 registrados, para garantizar que Tilapia salga en las 3 opciones
      const segundo1 = sacarPlatoPorProteinaYTipo(
        protSeg1,
        'segundo',
        platosUsados,
        protSeg1 === tilapiaId
      )
      const segundo2 = sacarPlatoPorProteinaYTipo(
        protSeg2,
        'segundo',
        platosUsados,
        protSeg2 === tilapiaId
      )

      if (!segundo1 || !segundo2) huboIncompletos = true

      nuevosMenus.push({
        sopa: sopaEncebollado,
        segundo1,
        segundo2,
        proteinaSopaNombre: 'Albacora',
        proteinaSeg1Nombre: obtenerNombreProteina(protSeg1),
        proteinaSeg2Nombre: obtenerNombreProteina(protSeg2)
      })
      continue
    }

    // CASO NORMAL (o EXCEPCIÓN 2: Tilapia presente sin Albacora)
    const ordenProteinas = mezclar(idsSeleccionados)

    // Priorizar para la sopa una proteína que sí tenga sopa sin usar disponible
    // (o una sopa de Tilapia si aún hay disponibles)
    const idxConSopa = ordenProteinas.findIndex((protId) =>
      platosDb.value.some(
        (p) =>
          !platosUsados.has(Number(p.id)) &&
          Number(p.proteina_id) === Number(protId) &&
          esSopaPlato(p)
      )
    )

    if (idxConSopa > 0) {
      const [protParaSopa] = ordenProteinas.splice(idxConSopa, 1)
      ordenProteinas.unshift(protParaSopa)
    }

    const [protSopa, protSeg1, protSeg2] = ordenProteinas

    const sopa = sacarPlatoPorProteinaYTipo(
      protSopa,
      'sopa',
      platosUsados,
      protSopa === tilapiaId
    )
    const segundo1 = sacarPlatoPorProteinaYTipo(
      protSeg1,
      'segundo',
      platosUsados,
      protSeg1 === tilapiaId
    )
    const segundo2 = sacarPlatoPorProteinaYTipo(
      protSeg2,
      'segundo',
      platosUsados,
      protSeg2 === tilapiaId
    )

    if (!sopa || !segundo1 || !segundo2) {
      huboIncompletos = true
    }

    nuevosMenus.push({
      sopa,
      segundo1,
      segundo2,
      proteinaSopaNombre: obtenerNombreProteina(protSopa),
      proteinaSeg1Nombre: obtenerNombreProteina(protSeg1),
      proteinaSeg2Nombre: obtenerNombreProteina(protSeg2)
    })
  }

  menusGenerados.value = nuevosMenus
  generado.value = true

  if (huboIncompletos) {
    mensajeAviso.value =
      'Algunas casillas quedaron vacías porque faltan platos distintos de esa proteína y tipo sin repetir entre los 3 menús.'
  }
}

onMounted(() => {
  cargarPlatos()
})
</script>

<style scoped>
.pagina-menu {
  padding: 2rem;
  font-family: sans-serif;
  max-width: 980px;
  margin: auto;
}

.barra-nav {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #e5e7eb;
}

.nav-link {
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  background: #f3f4f6;
  color: #1f2937;
  font-weight: 600;
}

.nav-link--activo {
  background: #2563eb;
  color: #ffffff;
}

.tarjeta-generador {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 2.25rem 2rem;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.titulo {
  margin: 0;
  text-align: center;
  font-size: 2rem;
  font-weight: 800;
  color: #111827;
}

.subtitulo {
  margin: 0.5rem 0 2rem;
  text-align: center;
  color: #6b7280;
  font-size: 0.95rem;
}

.fila-selectores {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.campo-select {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.campo-select label {
  font-size: 0.9rem;
  font-weight: 700;
  color: #374151;
}

.campo-select select {
  padding: 0.7rem 0.85rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.95rem;
  color: #1f2937;
  background-color: #ffffff;
  cursor: pointer;
}

.mensaje-error {
  margin: 0 0 1rem;
  padding: 0.65rem 0.9rem;
  border-radius: 8px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: center;
}

.mensaje-aviso {
  margin: 0 0 1rem;
  padding: 0.65rem 0.9rem;
  border-radius: 8px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  color: #92400e;
  font-size: 0.88rem;
  font-weight: 600;
  text-align: center;
}

.btn-generar {
  width: 100%;
  padding: 0.9rem 1.25rem;
  background-color: #0b63e5;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-generar:hover:not(:disabled) {
  background-color: #0950b8;
}

.btn-generar:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.grid-resultados {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  margin-top: 2rem;
}

.caja-menu {
  min-height: 270px;
  border: 1.5px dashed #d1d5db;
  border-radius: 10px;
  background-color: #fafafa;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.caja-titulo {
  font-size: 1.1rem;
  font-weight: 800;
  color: #111827;
  margin-bottom: 0.85rem;
}

.bloque-plato {
  width: 100%;
}

.etiqueta-tipo {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.14rem 0.55rem;
  border-radius: 999px;
  margin-bottom: 0.25rem;
}

.etiqueta-sopa {
  background: #dbeafe;
  color: #1e40af;
}

.etiqueta-segundo {
  background: #fef3c7;
  color: #92400e;
}

.divisor {
  width: 75%;
  height: 1px;
  background: #e5e7eb;
  margin: 0.65rem auto;
}

.esperando {
  color: #9ca3af;
  font-size: 0.95rem;
}

.sin-plato {
  color: #9ca3af;
  font-size: 0.82rem;
  font-style: italic;
}

.plato-nombre {
  font-size: 1rem;
  font-weight: 700;
  color: #111827;
}

.plato-meta {
  font-size: 0.8rem;
  color: #2563eb;
  font-weight: 600;
  margin-top: 0.1rem;
}

@media (max-width: 760px) {
  .fila-selectores,
  .grid-resultados {
    grid-template-columns: 1fr;
  }
}
</style>