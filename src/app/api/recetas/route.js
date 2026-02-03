// ============================================
// RUTA: src/app/api/recetas/route.js
// ============================================
import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

// GET /api/recetas?producto_id=X
export async function GET(request) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { searchParams } = new URL(request.url);
    const producto_id = searchParams.get('producto_id');

    if (!producto_id) {
      return NextResponse.json({ error: 'producto_id es requerido' }, { status: 400 });
    }

    const { rows: prod } = await wlQuery(
      'SELECT id FROM productos WHERE id = $1 AND negocio_id = $2',
      [producto_id, usuario.negocio_id]
    );
    if (prod.length === 0) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
    }

    const { rows } = await wlQuery(
      'SELECT * FROM recetas WHERE producto_id = $1 ORDER BY id',
      [producto_id]
    );

    return NextResponse.json({ recetas: rows });
  } catch (error) {
    console.error('Error al obtener recetas:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

// POST /api/recetas
export async function POST(request) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const body = await request.json();
    const { producto_id, nombre, instrucciones, pasos, ingredientes, tiempo_preparacion_min, porciones, porcion_base_cantidad, porcion_base_unidad, notas_cocina } = body;

    if (!producto_id) {
      return NextResponse.json({ error: 'producto_id es requerido' }, { status: 400 });
    }

    const { rows: prod } = await wlQuery(
      'SELECT id FROM productos WHERE id = $1 AND negocio_id = $2',
      [producto_id, usuario.negocio_id]
    );
    if (prod.length === 0) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
    }

    const { rows } = await wlQuery(
      `INSERT INTO recetas (producto_id, nombre, instrucciones, pasos, ingredientes, tiempo_preparacion_min, porciones, porcion_base_cantidad, porcion_base_unidad, notas_cocina)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        producto_id,
        nombre || null,
        instrucciones || null,
        JSON.stringify(pasos || []),
        JSON.stringify(ingredientes || []),
        tiempo_preparacion_min || null,
        porciones || 1,
        porcion_base_cantidad || 1,
        porcion_base_unidad || 'porción',
        notas_cocina || null
      ]
    );

    return NextResponse.json({ receta: rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Error al crear receta:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}