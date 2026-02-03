import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import slugify from 'slugify';

// GET /api/productos/[id]
export async function GET(request, { params }) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { id } = await params;
    const { rows } = await wlQuery(
      `SELECT p.*, c.nombre as categoria_nombre,
        (SELECT json_agg(json_build_object('id', pi.id, 'url', pi.url, 'public_id', pi.public_id, 'es_principal', pi.es_principal, 'orden', pi.orden, 'alt_text', pi.alt_text) ORDER BY pi.orden)
         FROM producto_imagenes pi WHERE pi.producto_id = p.id
        ) as imagenes,
        (SELECT json_agg(json_build_object('id', r.id, 'nombre', r.nombre, 'instrucciones', r.instrucciones, 'pasos', r.pasos, 'ingredientes', r.ingredientes, 'tiempo_preparacion_min', r.tiempo_preparacion_min, 'notas_cocina', r.notas_cocina) ORDER BY r.id)
         FROM recetas r WHERE r.producto_id = p.id AND r.activa = true
        ) as recetas
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE p.id = $1 AND p.negocio_id = $2`,
      [id, usuario.negocio_id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ producto: rows[0] });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

// PUT /api/productos/[id]
export async function PUT(request, { params }) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { id } = await params;
    const body = await request.json();
    const {
      nombre, descripcion, descripcion_corta, precio, precio_oferta,
      costo, sku, stock, stock_minimo, unidad, categoria_id,
      destacado, activo, tags, info_bot, campos_custom, imagenes
    } = body;

    const slug = nombre ? slugify(nombre, { lower: true, strict: true }) : undefined;

    const { rows } = await wlQuery(
      `UPDATE productos SET
        nombre = COALESCE($3, nombre),
        slug = COALESCE($4, slug),
        descripcion = COALESCE($5, descripcion),
        descripcion_corta = COALESCE($6, descripcion_corta),
        precio = COALESCE($7, precio),
        precio_oferta = $8,
        costo = $9,
        sku = COALESCE($10, sku),
        stock = COALESCE($11, stock),
        stock_minimo = COALESCE($12, stock_minimo),
        unidad = COALESCE($13, unidad),
        categoria_id = $14,
        destacado = COALESCE($15, destacado),
        activo = COALESCE($16, activo),
        tags = COALESCE($17, tags),
        info_bot = COALESCE($18, info_bot),
        campos_custom = COALESCE($19, campos_custom)
       WHERE id = $1 AND negocio_id = $2
       RETURNING *`,
      [
        id, usuario.negocio_id, nombre, slug,
        descripcion, descripcion_corta, precio,
        precio_oferta !== undefined ? precio_oferta : undefined,
        costo !== undefined ? costo : undefined,
        sku, stock, stock_minimo, unidad,
        categoria_id !== undefined ? categoria_id : undefined,
        destacado, activo, tags || null,
        info_bot ? JSON.stringify(info_bot) : null,
        campos_custom ? JSON.stringify(campos_custom) : null
      ]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
    }

    // Si mandan imágenes, actualizar
    if (imagenes !== undefined) {
      // Borrar las actuales
      await wlQuery('DELETE FROM producto_imagenes WHERE producto_id = $1', [id]);
      // Insertar nuevas
      for (let i = 0; i < imagenes.length; i++) {
        const img = imagenes[i];
        await wlQuery(
          `INSERT INTO producto_imagenes (producto_id, url, public_id, es_principal, orden, alt_text)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, img.url, img.public_id || null, img.es_principal || i === 0, i, img.alt_text || null]
        );
      }
    }

    return NextResponse.json({ producto: rows[0] });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

// DELETE /api/productos/[id]
export async function DELETE(request, { params }) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { id } = await params;
    const { rows } = await wlQuery(
      'DELETE FROM productos WHERE id = $1 AND negocio_id = $2 RETURNING id',
      [id, usuario.negocio_id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, mensaje: 'Producto eliminado' });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
