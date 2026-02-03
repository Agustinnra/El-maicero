import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';

// GET /api/public/categorias?negocio_id=1
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const negocio_id = searchParams.get('negocio_id') || 1;

    const { rows } = await wlQuery(
      `SELECT c.id, c.nombre, c.slug, c.imagen_url, c.orden,
              COUNT(p.id) FILTER (WHERE p.activo = true) as total_productos
       FROM categorias c
       LEFT JOIN productos p ON c.id = p.categoria_id
       WHERE c.negocio_id = $1 AND c.activa = true
       GROUP BY c.id
       HAVING COUNT(p.id) FILTER (WHERE p.activo = true) > 0
       ORDER BY c.orden, c.nombre`,
      [negocio_id]
    );

    return NextResponse.json({ categorias: rows });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
