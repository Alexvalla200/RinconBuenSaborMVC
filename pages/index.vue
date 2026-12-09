<template>
  <div style="padding: 2rem; font-family: sans-serif; max-width: 850px; margin: auto;">
    
    <nav style="display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.5rem; padding-bottom: 0.75rem; border-bottom: 1px solid #e5e7eb;">
  <NuxtLink
    to="/"
    style="text-decoration: none; padding: 0.5rem 1rem; border-radius: 8px; background: #2563eb; color: #ffffff; font-weight: 600;"
  >
    Ingresar Platos
  </NuxtLink>
  <NuxtLink
    to="/generar-menu"
    style="text-decoration: none; padding: 0.5rem 1rem; border-radius: 8px; background: #f3f4f6; color: #1f2937; font-weight: 600;"
  >
    Generar Menús
  </NuxtLink>
</nav>

    <h2>{{ editandoId ? 'Editar Plato' : 'Ingresar Nuevo Plato' }}</h2>

    <!-- Formulario de Registro / Edición -->
    <form @submit.prevent="guardarPlato" style="display: flex; flex-direction: column; gap: 1rem; background: #f9fafb; padding: 1.5rem; border-radius: 8px; border: 1px solid #e5e7eb;">
      <div style="display: flex; flex-direction: column;">
        <label style="font-weight: 600; margin-bottom: 0.3rem;">Nombre del Plato:</label>
        <input type="text" v-model="formulario.nombre" placeholder="Ej. Seco de Pollo, Sopa de Res..." required style="padding: 0.6rem; border: 1px solid #d1d5db; border-radius: 4px;" />
      </div>
      
      <div style="display: flex; flex-direction: column;">
        <label style="font-weight: 600; margin-bottom: 0.3rem;">Tipo (Sopa o Segundo):</label>
        <select v-model="formulario.tipo_id" required style="padding: 0.6rem; border: 1px solid #d1d5db; border-radius: 4px;">
          <option :value="1">Sopa</option>
          <option :value="2">Segundo</option>
        </select>
      </div>

      <!-- Dropdown 1: Categoría -->
      <div style="display: flex; flex-direction: column;">
        <label style="font-weight: 600; margin-bottom: 0.3rem;">Grupo de Alimento:</label>
        <select v-model="categoriaSeleccionada" @change="filtrarProteinas" required style="padding: 0.6rem; border: 1px solid #d1d5db; border-radius: 4px;">
          <option value="">Seleccione un grupo...</option>
          <option v-for="cat in categoriasDb" :key="cat.id" :value="cat.id">
            {{ cat.nombre }}
          </option>
        </select>
      </div>

      <!-- Dropdown 2: Proteína en cascada -->
      <div style="display: flex; flex-direction: column;">
        <label style="font-weight: 600; margin-bottom: 0.3rem;">Proteína Específica:</label>
        <select v-model="formulario.proteina_id" :disabled="!proteinasFiltradas.length" required style="padding: 0.6rem; border: 1px solid #d1d5db; border-radius: 4px;">
          <option value="">Seleccione la proteína...</option>
          <option v-for="prot in proteinasFiltradas" :key="prot.id" :value="prot.id">
            {{ prot.nombre }}
          </option>
        </select>
      </div>

      <div style="display: flex; gap: 0.75rem; margin-top: 0.5rem;">
        <button
          type="submit"
          :style="{
            flex: 1,
            padding: '0.8rem',
            backgroundColor: editandoId ? '#d97706' : '#2563eb',
            color: 'white',
            fontWeight: 'bold',
            cursor: 'pointer',
            border: 'none',
            borderRadius: '4px'
          }"
        >
          {{ editandoId ? 'Actualizar Plato' : 'Guardar Plato' }}
        </button>

        <button
          v-if="editandoId"
          type="button"
          @click="cancelarEdicion"
          style="padding: 0.8rem 1.2rem; background-color: #6b7280; color: white; font-weight: bold; cursor: pointer; border: none; border-radius: 4px;"
        >
          Cancelar
        </button>
      </div>
    </form>

    <!-- ÁREA INFERIOR: Cuadro de Platos Registrados -->
    <div style="margin-top: 3rem; border: 2px solid #ef4444; padding: 1.5rem; border-radius: 8px; background: #fff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
      <h3 style="margin-top: 0; color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 0.5rem;">Menú de Platos Registrados en el Sistema</h3>
      
      <div v-if="platosList.length === 0" style="color: #6b7280; text-align: center; padding: 2rem;">
        No hay platos registrados todavía. ¡Agrega el primero arriba!
      </div>

      <div v-else style="max-height: 360px; overflow-y: auto; margin-top: 1rem; border: 1px solid #e5e7eb; border-radius: 6px;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f3f4f6; text-align: left; border-bottom: 2px solid #d1d5db;">
              <th style="padding: 0.75rem; position: sticky; top: 0; background-color: #f3f4f6; z-index: 1;">Plato</th>
              <th style="padding: 0.75rem; position: sticky; top: 0; background-color: #f3f4f6; z-index: 1;">Tipo</th>
              <th style="padding: 0.75rem; position: sticky; top: 0; background-color: #f3f4f6; z-index: 1;">Grupo</th>
              <th style="padding: 0.75rem; position: sticky; top: 0; background-color: #f3f4f6; z-index: 1;">Proteína</th>
              <th style="padding: 0.75rem; position: sticky; top: 0; background-color: #f3f4f6; z-index: 1; text-align: right;">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="plato in platosList"
              :key="plato.id"
              :style="{
                borderBottom: '1px solid #e5e7eb',
                backgroundColor: editandoId === plato.id ? '#fef3c7' : 'transparent'
              }"
            >
              <td style="padding: 0.75rem; font-weight: 500;">{{ plato.nombre }}</td>
              <td style="padding: 0.75rem;">
                <span :style="{ background: plato.tipo === 'Sopa' ? '#dbeafe' : '#fef3c7', color: plato.tipo === 'Sopa' ? '#1e40af' : '#92400e', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.85rem' }">
                  {{ plato.tipo }}
                </span>
              </td>
              <td style="padding: 0.75rem;">{{ plato.categoria }}</td>
              <td style="padding: 0.75rem; font-weight: 600; color: #2563eb;">{{ plato.proteina }}</td>
              <td style="padding: 0.75rem; text-align: right; white-space: nowrap;">
                <button
                  type="button"
                  @click="iniciarEdicion(plato)"
                  title="Editar plato"
                  style="margin-right: 0.45rem; padding: 0.25rem 0.6rem; border: 1px solid #d1d5db; background: #ffffff; color: #1f2937; border-radius: 5px; cursor: pointer; font-size: 0.82rem; font-weight: 600;"
                >
                  Editar
                </button>
                <button
                  type="button"
                  @click="eliminarPlato(plato)"
                  title="Eliminar plato"
                  style="padding: 0.25rem 0.55rem; border: none; background: #fee2e2; color: #b91c1c; border-radius: 5px; cursor: pointer; font-size: 0.85rem; font-weight: 700;"
                >
                  ✕
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const formulario = ref({ nombre: '', tipo_id: 1, proteina_id: '' })
const categoriaSeleccionada = ref('')
const proteinasFiltradas = ref([])
const platosList = ref([])
const editandoId = ref(null)

// Categorías sincronizadas con tu BD
const categoriasDb = [
  { id: 1, nombre: 'Carnes Rojas' },
  { id: 2, nombre: 'Aves' },
  { id: 3, nombre: 'Mariscos' },
  { id: 4, nombre: 'Especiales' }
]

// Proteínas organizadas por categoría de acuerdo a tu base de datos
const proteinasPorCategoria = {
  1: [
    { id: 1, nombre: 'Res' },
    { id: 2, nombre: 'Cerdo' }
  ],
  2: [
    { id: 3, nombre: 'Pollo' }
  ],
  3: [
    { id: 4, nombre: 'Tilapia' }
  ],
  4: [
    { id: 5, nombre: 'Albacora' },
    { id: 6, nombre: 'Camarón' },
    { id: 7, nombre: 'Cuero' },
    { id: 8, nombre: 'Pata' },
    { id: 9, nombre: 'Queso' },
    { id: 10, nombre: 'Hígado' },
    { id: 11, nombre: 'Milanesa' }
  ]
}

const filtrarProteinas = () => {
  formulario.value.proteina_id = ''
  proteinasFiltradas.value = categoriaSeleccionada.value
    ? (proteinasPorCategoria[categoriaSeleccionada.value] || [])
    : []
}

const limpiarFormulario = () => {
  editandoId.value = null
  formulario.value.nombre = ''
  formulario.value.tipo_id = 1
  formulario.value.proteina_id = ''
  categoriaSeleccionada.value = ''
  proteinasFiltradas.value = []
}

// Cargar datos del plato seleccionado en el formulario para editarlo
const iniciarEdicion = (plato) => {
  editandoId.value = plato.id
  formulario.value.nombre = plato.nombre
  formulario.value.tipo_id = Number(plato.tipo_id)

  // Buscar a qué grupo corresponde su proteina_id en el catálogo local
  let catId = Number(plato.categoria_id)
  for (const [key, lista] of Object.entries(proteinasPorCategoria)) {
    if (lista.some((p) => p.id === Number(plato.proteina_id))) {
      catId = Number(key)
      break
    }
  }

  categoriaSeleccionada.value = catId
  proteinasFiltradas.value = proteinasPorCategoria[catId] || []
  formulario.value.proteina_id = Number(plato.proteina_id)

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const cancelarEdicion = () => {
  limpiarFormulario()
}

// Función para obtener los platos de la base de datos
const obtenerPlatos = async () => {
  try {
    const res = await $fetch('/api/platos')
    if (res.success) {
      platosList.value = res.platos
    }
  } catch (error) {
    console.error('Error al cargar la lista de platos:', error)
  }
}

// Función para guardar o actualizar plato y refrescar la tabla
const guardarPlato = async () => {
  try {
    if (editandoId.value) {
      await $fetch(`/api/platos/${editandoId.value}`, {
        method: 'PUT',
        body: formulario.value
      })
      alert('¡Plato actualizado con éxito!')
    } else {
      await $fetch('/api/platos', {
        method: 'POST',
        body: formulario.value
      })
      alert('¡Plato guardado con éxito!')
    }

    limpiarFormulario()
    await obtenerPlatos()
  } catch (error) {
    alert(error?.data?.statusMessage || 'Error al guardar el plato')
  }
}

// Función para eliminar plato con el botón X
const eliminarPlato = async (plato) => {
  const confirmado = window.confirm(`¿Estás seguro de eliminar "${plato.nombre}"?`)
  if (!confirmado) return

  try {
    await $fetch(`/api/platos/${plato.id}`, {
      method: 'DELETE'
    })

    if (editandoId.value === plato.id) {
      limpiarFormulario()
    }

    await obtenerPlatos()
  } catch (error) {
    alert(error?.data?.statusMessage || 'Error al eliminar el plato')
  }
}

// Cargar los platos automáticamente al abrir la página
onMounted(() => {
  obtenerPlatos()
})
</script>