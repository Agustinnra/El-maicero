import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { wlQuery } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-cambiar';
const TOKEN_EXPIRY = '7d';

// Hashear password
export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

// Verificar password
export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// Generar JWT
export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

// Verificar JWT
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// Obtener usuario actual desde cookies
export async function getUsuarioActual() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded) return null;

  const { rows } = await wlQuery(
    'SELECT id, negocio_id, nombre, email, rol FROM usuarios WHERE id = $1 AND activo = true',
    [decoded.id]
  );

  return rows[0] || null;
}

// Helper para proteger API routes
export async function requireAuth() {
  const usuario = await getUsuarioActual();
  if (!usuario) {
    return { error: 'No autorizado', status: 401 };
  }
  return { usuario };
}

// Helper para requerir rol específico
export async function requireRol(...roles) {
  const { usuario, error, status } = await requireAuth();
  if (error) return { error, status };

  if (!roles.includes(usuario.rol)) {
    return { error: 'Sin permisos', status: 403 };
  }
  return { usuario };
}
