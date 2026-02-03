import { wlQuery } from '@/lib/db';
import { getUsuarioActual } from '@/lib/auth';
import Link from 'next/link';

async function getStats(negocio_id) {
  const [productos, categorias, pedidos, clientes] = await Promise.all([
    wlQuery('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE activo) as activos FROM productos WHERE negocio_id = $1', [negocio_id]),
    wlQuery('SELECT COUNT(*) as total FROM categorias WHERE negocio_id = $1 AND activa = true', [negocio_id]),
    wlQuery('SELECT COUNT(*) as total FROM pedidos WHERE negocio_id = $1', [negocio_id]),
    wlQuery('SELECT COUNT(*) as total FROM clientes WHERE negocio_id = $1', [negocio_id]),
  ]);

  return {
    productos: productos.rows[0],
    categorias: categorias.rows[0].total,
    pedidos: pedidos.rows[0].total,
    clientes: clientes.rows[0].total,
  };
}

export default async function AdminDashboard() {
  const usuario = await getUsuarioActual();
  if (!usuario) return null;

  const stats = await getStats(usuario.negocio_id);

  const cards = [
    { label: 'Productos activos', value: stats.productos.activos, total: stats.productos.total, href: '/admin/productos', icon: '📦', color: 'blue' },
    { label: 'Categorías', value: stats.categorias, href: '/admin/categorias', icon: '📁', color: 'green' },
    { label: 'Pedidos', value: stats.pedidos, href: '/admin/pedidos', icon: '🛒', color: 'purple' },
    { label: 'Clientes', value: stats.clientes, href: '#', icon: '👤', color: 'orange' },
  ];

  const colorMap = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`p-5 rounded-xl border-2 ${colorMap[card.color]} hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">{card.label}</p>
                <p className="text-3xl font-bold mt-1">{card.value}</p>
                {card.total && card.total !== card.value && (
                  <p className="text-xs opacity-60 mt-1">{card.total} total</p>
                )}
              </div>
              <span className="text-3xl">{card.icon}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Acciones rápidas */}
      <h2 className="text-lg font-semibold text-gray-700 mb-3">Acciones rápidas</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Link
          href="/admin/productos/nuevo"
          className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <span className="text-2xl">➕</span>
          <div>
            <p className="font-medium text-gray-800">Agregar producto</p>
            <p className="text-xs text-gray-500">Subir un nuevo producto al catálogo</p>
          </div>
        </Link>
        <Link
          href="/admin/categorias"
          className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-green-300 hover:shadow-sm transition-all"
        >
          <span className="text-2xl">📁</span>
          <div>
            <p className="font-medium text-gray-800">Gestionar categorías</p>
            <p className="text-xs text-gray-500">Crear o editar categorías</p>
          </div>
        </Link>
        <Link
          href="/admin/pedidos"
          className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-purple-300 hover:shadow-sm transition-all"
        >
          <span className="text-2xl">🛒</span>
          <div>
            <p className="font-medium text-gray-800">Ver pedidos</p>
            <p className="text-xs text-gray-500">Gestionar pedidos activos</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
