import { getDbPool } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  const nombre = typeof body?.nombre === 'string' ? body.nombre.trim() : ''
  const tipoId = Number(body?.tipo_id)
  const proteinaId = Number(body?.proteina_id)

  if (!id || Number.isNaN(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID de plato inválido'
    })
  }

  if (!nombre || !tipoId || !proteinaId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Todos los campos son obligatorios'
    })
  }

  try {
    const pool = getDbPool()

    // Evita duplicar otro plato con el mismo nombre y proteína
    const dup = await pool.query(
      `SELECT id FROM platos
       WHERE LOWER(nombre) = LOWER($1) AND proteina_id = $2 AND id <> $3`,
      [nombre, proteinaId, id]
    )

    if (dup.rows.length > 0) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Error BD: Ya existe otro plato igual para esta proteína.'
      })
    }

    const updated = await pool.query(
      `UPDATE platos
       SET nombre = $1, tipo_id = $2, proteina_id = $3
       WHERE id = $4
       RETURNING id, nombre, tipo_id, proteina_id`,
      [nombre, tipoId, proteinaId, id]
    )

    if (updated.rows.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Plato no encontrado'
      })
    }

    return {
      success: true,
      plato: updated.rows[0]
    }
  } catch (error) {
    if (error.statusCode) throw error
    if (error.code === '23505') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Error BD: Plato duplicado para esta proteína.'
      })
    }
    throw createError({
      statusCode: 500,
      statusMessage: `Error al actualizar plato: ${error.message || error}`
    })
  }
})