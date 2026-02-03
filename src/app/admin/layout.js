import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { wlQuery } from '@/lib/db';
import AdminSidebar from '@/components/AdminSidebar';

async function getAdminData() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded) return null;

    const { rows: usuarios } = await wlQuery(
      'SELECT id, negocio_id, nombre, email, rol FROM usuarios WHERE id = $1',
      [decoded.id]
    );
    if (usuarios.length === 0) return null;

    const usuario = usuarios[0];

    const { rows: negocios } = await wlQuery(
      'SELECT id, nombre, slug, config FROM negocios WHERE id = $1',
      [usuario.negocio_id]
    );

    return {
      usuario,
      negocio: negocios[0] || null,
    };
  } catch {
    return null;
  }
}

export default async function AdminLayout({ children }) {
  const data = await getAdminData();

  // Si no hay datos, el middleware ya redirigirá a login
  if (!data) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar negocio={data.negocio} usuario={data.usuario} />
      <main className="flex-1 p-6 overflow-auto">
        {children}
      </main>
    </div>
  );
}
