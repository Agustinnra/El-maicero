import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const { nombre, email, password, negocio_id } = await request.json();

    if (!nombre || !email || !password || !negocio_id) {
      return NextResponse.json({ error: 'Todos los campos son requeridos' }, { status: 400 });
    }

    // Verificar que el negocio existe
    const { rows: negocios } = await wlQuery(
      'SELECT id FROM negocios WHERE id = $1',
      [negocio_id]
    );

    if (negocios.length === 0) {
      return NextResponse.json({ error: 'Negocio no encontrado' }, { status: 404 });
    }

    // Verificar que el email no existe en ese negocio
    const { rows: existente } = await wlQuery(
      'SELECT id FROM usuarios WHERE email = $1 AND negocio_id = $2',
      [email, negocio_id]
    );

    if (existente.length > 0) {
      return NextResponse.json({ error: 'El email ya está registrado' }, { status: 409 });
    }

    const password_hash = await hashPassword(password);

    const { rows } = await wlQuery(
      `INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol)
       VALUES ($1, $2, $3, $4, 'admin')
       RETURNING id, negocio_id, nombre, email, rol`,
      [negocio_id, nombre, email, password_hash]
    );

    const usuario = rows[0];

    const token = generateToken({
      id: usuario.id,
      negocio_id: usuario.negocio_id,
      email: usuario.email,
      rol: usuario.rol,
    });

    const response = NextResponse.json({ ok: true, usuario });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Error en registro:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
