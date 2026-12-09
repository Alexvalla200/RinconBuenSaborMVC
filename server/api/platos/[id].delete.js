import { getDbPool } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  if (!id || Number.isNaN(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID de plato inválido'
    })
  }

  try {
    const pool = getDbPool()
    const deleted = await pool.query(
      'DELETE FROM platos WHERE id = $1 RETURNING id',
      [id]
    )

    if (deleted.rows.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Plato no encontrado'
      })
    }

    return {
      success: true,
      deletedId: deleted.rows[0].id
    }
  } catch (error) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      statusMessage: `Error al eliminar plato: ${error.message || error}`
    })
  }
})