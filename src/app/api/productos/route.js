import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import slugify from 'slugify';

// GET /api/productos — Listar productos del negocio
export async function GET(request) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { searchParams } = new URL(request.url);
    const categoria_id = searchParams.get('categoria_id');
    const buscar = searchParams.get('buscar');
    const activo = searchParams.get('activo');

    let queryText = `
      SELECT p.*, c.nombre as categoria_nombre,
        (SELECT json_agg(json_build_object('id', pi.id, 'url', pi.url, 'es_principal', pi.es_principal, 'orden', pi.orden) ORDER BY pi.orden)
         FROM producto_imagenes pi WHERE pi.producto_id = p.id
        ) as imagenes
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.negocio_id = $1
    `;
    const params = [usuario.negocio_id];
    let paramIndex = 2;

    if (categoria_id) {
      queryText += ` AND p.categoria_id = $${paramIndex}`;
      params.push(categoria_id);
      paramIndex++;
    }

    if (buscar) {
      queryText += ` AND (p.nombre ILIKE $${paramIndex} OR p.descripcion ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex})`;
      params.push(`%${buscar}%`);
      paramIndex++;
    }

    if (activo !== null && activo !== undefined) {
      queryText += ` AND p.activo = $${paramIndex}`;
      params.push(activo === 'true');
      paramIndex++;
    }

    queryText += ' ORDER BY p.orden ASC, p.nombre ASC';

    const { rows } = await wlQuery(queryText, params);

    return NextResponse.json({ productos: rows });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

// POST /api/productos — Crear producto
export async function POST(request) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const body = await request.json();
    const {
      nombre, descripcion, descripcion_corta, precio, precio_oferta,
      costo, sku, stock, stock_minimo, unidad, categoria_id,
      destacado, tags, info_bot, campos_custom, imagenes
    } = body;

    if (!nombre || !precio) {
      return NextResponse.json({ error: 'Nombre y precio son requeridos' }, { status: 400 });
    }

    const slug = slugify(nombre, { lower: true, strict: true });

    // Insertar producto
    const { rows } = await wlQuery(
      `INSERT INTO productos (
        negocio_id, categoria_id, nombre, slug, descripcion, descripcion_corta,
        precio, precio_oferta, costo, sku, stock, stock_minimo, unidad,
        destacado, tags, info_bot, campos_custom
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      RETURNING *`,
      [
        usuario.negocio_id, categoria_id || null, nombre, slug,
        descripcion || null, descripcion_corta || null,
        precio, precio_oferta || null, costo || null,
        sku || null, stock ?? 0, stock_minimo ?? 5, unidad || 'pieza',
        destacado || false, tags || [], info_bot || {}, campos_custom || {}
      ]
    );

    const producto = rows[0];

    // Insertar imágenes si hay
    if (imagenes && imagenes.length > 0) {
      for (let i = 0; i < imagenes.length; i++) {
        const img = imagenes[i];
        await wlQuery(
          `INSERT INTO producto_imagenes (producto_id, url, public_id, es_principal, orden, alt_text)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [producto.id, img.url, img.public_id || null, i === 0, i, img.alt_text || null]
        );
      }
    }

    // Retornar producto con imágenes
    const { rows: completo } = await wlQuery(
      `SELECT p.*,
        (SELECT json_agg(json_build_object('id', pi.id, 'url', pi.url, 'es_principal', pi.es_principal, 'orden', pi.orden) ORDER BY pi.orden)
         FROM producto_imagenes pi WHERE pi.producto_id = p.id
        ) as imagenes
       FROM productos p WHERE p.id = $1`,
      [producto.id]
    );

    return NextResponse.json({ producto: completo[0] }, { status: 201 });
  } catch (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Ya existe un producto con ese nombre o SKU' }, { status: 409 });
    }
    console.error('Error al crear producto:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
