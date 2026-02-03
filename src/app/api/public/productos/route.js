// ============================================
// RUTA: src/app/api/public/productos/route.js
// ============================================
import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';

// GET /api/public/productos?negocio_id=1&categoria=slug&destacados=1&buscar=texto
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const negocio_id = searchParams.get('negocio_id') || 1;
    const categoriaSlug = searchParams.get('categoria');
    const destacados = searchParams.get('destacados');
    const buscar = searchParams.get('buscar');

    let query = `
      SELECT p.id, p.nombre, p.slug, p.descripcion_corta, p.descripcion,
             p.precio, p.precio_oferta, p.destacado, p.tags,
             c.nombre as categoria_nombre, c.slug as categoria_slug,
             (SELECT json_agg(json_build_object('id', pi.id, 'url', pi.url, 'es_principal', pi.es_principal, 'orden', pi.orden) ORDER BY pi.orden)
              FROM producto_imagenes pi WHERE pi.producto_id = p.id
             ) as imagenes
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.negocio_id = $1 AND p.activo = true
    `;
    const params = [negocio_id];
    let paramIndex = 2;

    if (categoriaSlug) {
      query += ` AND c.slug = $${paramIndex}`;
      params.push(categoriaSlug);
      paramIndex++;
    }

    if (destacados === '1') {
      query += ` AND p.destacado = true`;
    }

    if (buscar) {
      query += ` AND (p.nombre ILIKE $${paramIndex} OR p.descripcion ILIKE $${paramIndex} OR p.tags ILIKE $${paramIndex})`;
      params.push(`%${buscar}%`);
      paramIndex++;
    }

    query += ` ORDER BY p.destacado DESC, p.orden, p.nombre`;

    const { rows } = await wlQuery(query, params);

    return NextResponse.json({ productos: rows });
  } catch (error) {
    console.error('Error público productos:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}