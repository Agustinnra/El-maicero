import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';
import { verifyPassword, generateToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email y contraseña requeridos' }, { status: 400 });
    }

    const { rows } = await wlQuery(
      'SELECT id, negocio_id, nombre, email, password_hash, rol FROM usuarios WHERE email = $1 AND activo = true',
      [email]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
    }

    const usuario = rows[0];
    const passwordOk = await verifyPassword(password, usuario.password_hash);

    if (!passwordOk) {
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
    }

    // Actualizar último login
    await wlQuery('UPDATE usuarios SET ultimo_login = NOW() WHERE id = $1', [usuario.id]);

    // Generar token
    const token = generateToken({
      id: usuario.id,
      negocio_id: usuario.negocio_id,
      email: usuario.email,
      rol: usuario.rol,
    });

    // Setear cookie
    const response = NextResponse.json({
      ok: true,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        negocio_id: usuario.negocio_id,
      },
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Error en login:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
