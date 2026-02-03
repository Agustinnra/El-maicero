// ============================================
// RUTA: src/app/api/recetas/[id]/route.js
// ============================================
import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

// PUT /api/recetas/[id]
export async function PUT(request, { params }) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { id } = await params;
    const body = await request.json();
    const { nombre, instrucciones, pasos, ingredientes, tiempo_preparacion_min, porciones, porcion_base_cantidad, porcion_base_unidad, notas_cocina, activa } = body;

    const { rows: check } = await wlQuery(
      `SELECT r.id FROM recetas r
       JOIN productos p ON r.producto_id = p.id
       WHERE r.id = $1 AND p.negocio_id = $2`,
      [id, usuario.negocio_id]
    );
    if (check.length === 0) {
      return NextResponse.json({ error: 'Receta no encontrada' }, { status: 404 });
    }

    const { rows } = await wlQuery(
      `UPDATE recetas SET
        nombre = COALESCE($2, nombre),
        instrucciones = COALESCE($3, instrucciones),
        pasos = COALESCE($4, pasos),
        ingredientes = COALESCE($5, ingredientes),
        tiempo_preparacion_min = COALESCE($6, tiempo_preparacion_min),
        porciones = COALESCE($7, porciones),
        porcion_base_cantidad = COALESCE($8, porcion_base_cantidad),
        porcion_base_unidad = COALESCE($9, porcion_base_unidad),
        notas_cocina = COALESCE($10, notas_cocina),
        activa = COALESCE($11, activa)
       WHERE id = $1
       RETURNING *`,
      [
        id,
        nombre,
        instrucciones,
        pasos ? JSON.stringify(pasos) : null,
        ingredientes ? JSON.stringify(ingredientes) : null,
        tiempo_preparacion_min,
        porciones,
        porcion_base_cantidad,
        porcion_base_unidad,
        notas_cocina,
        activa
      ]
    );

    return NextResponse.json({ receta: rows[0] });
  } catch (error) {
    console.error('Error al actualizar receta:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

// DELETE /api/recetas/[id]
export async function DELETE(request, { params }) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { id } = await params;

    const { rows } = await wlQuery(
      `DELETE FROM recetas r
       USING productos p
       WHERE r.producto_id = p.id AND r.id = $1 AND p.negocio_id = $2
       RETURNING r.id`,
      [id, usuario.negocio_id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Receta no encontrada' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, mensaje: 'Receta eliminada' });
  } catch (error) {
    console.error('Error al eliminar receta:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}