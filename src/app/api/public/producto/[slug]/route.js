// ============================================
// RUTA: src/app/api/public/producto/[slug]/route.js
// ============================================
import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';

// GET /api/public/producto/[slug]?negocio_id=1
export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const negocio_id = searchParams.get('negocio_id') || 1;

    const { rows } = await wlQuery(
      `SELECT p.*, c.nombre as categoria_nombre, c.slug as categoria_slug
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE p.negocio_id = $1 AND p.slug = $2 AND p.activo = true`,
      [negocio_id, slug]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
    }

    // Productos relacionados (misma categoría)
    const { rows: relacionados } = await wlQuery(
      `SELECT id, nombre, slug, precio, precio_oferta
       FROM productos
       WHERE negocio_id = $1 AND categoria_id = $2 AND id != $3 AND activo = true
       ORDER BY RANDOM() LIMIT 4`,
      [negocio_id, rows[0].categoria_id, rows[0].id]
    );

    return NextResponse.json({ producto: rows[0], relacionados });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}