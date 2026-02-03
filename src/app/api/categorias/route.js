import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import slugify from 'slugify';

// GET /api/categorias — Listar categorías del negocio
export async function GET(request) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { rows } = await wlQuery(
      `SELECT * FROM categorias 
       WHERE negocio_id = $1 
       ORDER BY orden ASC, nombre ASC`,
      [usuario.negocio_id]
    );

    return NextResponse.json({ categorias: rows });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

// POST /api/categorias — Crear categoría
export async function POST(request) {
  try {
    const { usuario, error, status } = await requireAuth();
    if (error) return NextResponse.json({ error }, { status });

    const { nombre, descripcion, imagen_url, orden } = await request.json();

    if (!nombre) {
      return NextResponse.json({ error: 'El nombre es requerido' }, { status: 400 });
    }

    const slug = slugify(nombre, { lower: true, strict: true });

    const { rows } = await wlQuery(
      `INSERT INTO categorias (negocio_id, nombre, slug, descripcion, imagen_url, orden)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [usuario.negocio_id, nombre, slug, descripcion || null, imagen_url || null, orden || 0]
    );

    return NextResponse.json({ categoria: rows[0] }, { status: 201 });
  } catch (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Ya existe una categoría con ese nombre' }, { status: 409 });
    }
    console.error('Error al crear categoría:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
