import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import slugify from 'slugify';

// GET /api/categorias/[id]
export async function GET(request, { params }) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { id } = await params;
    const { rows } = await wlQuery(
      'SELECT * FROM categorias WHERE id = $1 AND negocio_id = $2',
      [id, usuario.negocio_id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Categoría no encontrada' }, { status: 404 });
    }

    return NextResponse.json({ categoria: rows[0] });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

// PUT /api/categorias/[id]
export async function PUT(request, { params }) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { id } = await params;
    const { nombre, descripcion, imagen_url, orden, activa } = await request.json();

    const slug = nombre ? slugify(nombre, { lower: true, strict: true }) : undefined;

    const { rows } = await wlQuery(
      `UPDATE categorias SET
        nombre = COALESCE($3, nombre),
        slug = COALESCE($4, slug),
        descripcion = COALESCE($5, descripcion),
        imagen_url = COALESCE($6, imagen_url),
        orden = COALESCE($7, orden),
        activa = COALESCE($8, activa)
       WHERE id = $1 AND negocio_id = $2
       RETURNING *`,
      [id, usuario.negocio_id, nombre, slug, descripcion, imagen_url, orden, activa]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Categoría no encontrada' }, { status: 404 });
    }

    return NextResponse.json({ categoria: rows[0] });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

// DELETE /api/categorias/[id]
export async function DELETE(request, { params }) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { id } = await params;
    const { rows } = await wlQuery(
      'DELETE FROM categorias WHERE id = $1 AND negocio_id = $2 RETURNING id',
      [id, usuario.negocio_id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Categoría no encontrada' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, mensaje: 'Categoría eliminada' });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
