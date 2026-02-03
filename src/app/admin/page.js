// ============================================
// RUTA: src/app/admin/page.js
// ============================================
import { wlQuery } from '@/lib/db';
import { getUsuarioActual } from '@/lib/auth';
import Link from 'next/link';

async function getStats(negocio_id) {
  const [productos, categorias, pedidos, clientes] = await Promise.all([
    wlQuery('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE activo) as activos FROM productos WHERE negocio_id = $1', [negocio_id]),
    wlQuery('SELECT COUNT(*) as total FROM categorias WHERE negocio_id = $1 AND activa = true', [negocio_id]),
    wlQuery('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE estado = \'pendiente\') as pendientes FROM pedidos WHERE negocio_id = $1', [negocio_id]),
    wlQuery('SELECT COUNT(*) as total FROM clientes WHERE negocio_id = $1', [negocio_id]),
  ]);

  return {
    productos: productos.rows[0],
    categorias: categorias.rows[0].total,
    pedidos: pedidos.rows[0],
    clientes: clientes.rows[0].total,
  };
}

async function getRecentOrders(negocio_id) {
  const { rows } = await wlQuery(`
    SELECT p.*, c.nombre as cliente_nombre, c.telefono as cliente_telefono
    FROM pedidos p
    LEFT JOIN clientes c ON p.cliente_id = c.id
    WHERE p.negocio_id = $1
    ORDER BY p.created_at DESC
    LIMIT 5
  `, [negocio_id]);
  return rows;
}

export default async function AdminDashboard() {
  const usuario = await getUsuarioActual();
  if (!usuario) return null;

  const stats = await getStats(usuario.negocio_id);
  const recentOrders = await getRecentOrders(usuario.negocio_id);

  const cards = [
    { 
      label: 'Productos activos', 
      value: stats.productos.activos, 
      total: stats.productos.total,
      subtitle: `${stats.productos.total} total`,
      href: '/admin/productos', 
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      color: 'mint'
    },
    { 
      label: 'Categorías', 
      value: stats.categorias, 
      href: '/admin/categorias', 
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
      color: 'forest'
    },
    { 
      label: 'Pedidos', 
      value: stats.pedidos.total,
      subtitle: stats.pedidos.pendientes > 0 ? `${stats.pedidos.pendientes} pendientes` : null,
      href: '/admin/pedidos', 
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
      color: 'gold',
      badge: stats.pedidos.pendientes > 0 ? stats.pedidos.pendientes : null
    },
    { 
      label: 'Clientes', 
      value: stats.clientes, 
      href: '/admin/clientes', 
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      color: 'bark'
    },
  ];

  const colorStyles = {
    mint: {
      bg: 'bg-gradient-to-br from-[#7CB97A]/10 to-[#7CB97A]/5',
      border: 'border-[#7CB97A]/30 hover:border-[#7CB97A]',
      icon: 'text-[#7CB97A]',
      value: 'text-[#5A9A58]'
    },
    forest: {
      bg: 'bg-gradient-to-br from-[#1B4332]/10 to-[#1B4332]/5',
      border: 'border-[#1B4332]/20 hover:border-[#1B4332]',
      icon: 'text-[#1B4332]',
      value: 'text-[#1B4332]'
    },
    gold: {
      bg: 'bg-gradient-to-br from-[#F4B942]/10 to-[#F4B942]/5',
      border: 'border-[#F4B942]/30 hover:border-[#F4B942]',
      icon: 'text-[#D4981F]',
      value: 'text-[#D4981F]'
    },
    bark: {
      bg: 'bg-gradient-to-br from-[#8B7355]/10 to-[#8B7355]/5',
      border: 'border-[#8B7355]/30 hover:border-[#8B7355]',
      icon: 'text-[#8B7355]',
      value: 'text-[#8B7355]'
    },
  };

  const statusColors = {
    pendiente: 'bg-[#F4B942]/20 text-[#D4981F]',
    confirmado: 'bg-[#7CB97A]/20 text-[#5A9A58]',
    enviado: 'bg-[#60A5FA]/20 text-[#2563EB]',
    entregado: 'bg-[#22C55E]/20 text-[#16A34A]',
    cancelado: 'bg-[#EF4444]/20 text-[#DC2626]',
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-['Fraunces'] text-3xl font-bold text-[#1B4332]">
          ¡Hola, {usuario.nombre?.split(' ')[0]}! 👋
        </h1>
        <p className="text-[#8B7355] mt-1">
          Aquí está el resumen de tu tienda hoy
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card) => {
          const styles = colorStyles[card.color];
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`relative p-6 rounded-2xl border-2 ${styles.bg} ${styles.border}
                         transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
            >
              {card.badge && (
                <span className="absolute -top-2 -right-2 w-7 h-7 flex items-center justify-center
                               bg-[#EF4444] text-white text-xs font-bold rounded-full shadow-lg animate-pulse">
                  {card.badge}
                </span>
              )}
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-[#8B7355]">{card.label}</p>
                  <p className={`text-4xl font-bold mt-2 ${styles.value}`}>{card.value}</p>
                  {card.subtitle && (
                    <p className="text-xs text-[#8B7355] mt-1">{card.subtitle}</p>
                  )}
                </div>
                <div className={`p-3 rounded-xl bg-white/50 ${styles.icon}`}>
                  {card.icon}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-[#E8E2D9] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-['Fraunces'] text-xl font-bold text-[#1B4332]">
              Pedidos recientes
            </h2>
            <Link 
              href="/admin/pedidos" 
              className="text-sm text-[#7CB97A] hover:text-[#5A9A58] font-medium"
            >
              Ver todos →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">📦</div>
              <p className="text-[#8B7355]">Aún no hay pedidos</p>
              <p className="text-sm text-[#8B7355]/70 mt-1">Los pedidos aparecerán aquí</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/pedidos/${order.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl bg-[#FDFBF7] hover:bg-[#F5F0E8]
                           border border-transparent hover:border-[#7CB97A]/30 transition-all"
                >
                  <div className="w-10 h-10 rounded-full bg-[#1B4332] flex items-center justify-center
                                text-white text-sm font-bold flex-shrink-0">
                    #{order.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#2C2416] truncate">
                      {order.cliente_nombre || 'Cliente'}
                    </p>
                    <p className="text-sm text-[#8B7355]">
                      {order.cliente_telefono || 'Sin teléfono'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#1B4332]">
                      ${parseFloat(order.total || 0).toFixed(2)}
                    </p>
                    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full
                                   ${statusColors[order.estado] || 'bg-gray-100 text-gray-600'}`}>
                      {order.estado || 'pendiente'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          {/* Actions Card */}
          <div className="bg-white rounded-2xl border-2 border-[#E8E2D9] p-6">
            <h2 className="font-['Fraunces'] text-xl font-bold text-[#1B4332] mb-4">
              Acciones rápidas
            </h2>
            <div className="space-y-3">
              <Link
                href="/admin/productos/nuevo"
                className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-[#7CB97A]/10 to-[#7CB97A]/5
                         border-2 border-[#7CB97A]/20 hover:border-[#7CB97A] transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#7CB97A] flex items-center justify-center
                              text-white group-hover:scale-110 transition-transform">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-[#1B4332]">Agregar producto</p>
                  <p className="text-xs text-[#8B7355]">Subir un nuevo producto</p>
                </div>
              </Link>

              <Link
                href="/admin/categorias"
                className="flex items-center gap-3 p-4 rounded-xl bg-[#FDFBF7]
                         border-2 border-[#E8E2D9] hover:border-[#F4B942] transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F4B942] flex items-center justify-center
                              text-[#1B4332] group-hover:scale-110 transition-transform">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-[#1B4332]">Gestionar categorías</p>
                  <p className="text-xs text-[#8B7355]">Crear o editar categorías</p>
                </div>
              </Link>

              <Link
                href="/admin/pedidos"
                className="flex items-center gap-3 p-4 rounded-xl bg-[#FDFBF7]
                         border-2 border-[#E8E2D9] hover:border-[#1B4332] transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#1B4332] flex items-center justify-center
                              text-white group-hover:scale-110 transition-transform">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-[#1B4332]">Ver pedidos</p>
                  <p className="text-xs text-[#8B7355]">Gestionar pedidos activos</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Store Link Card */}
          <div className="bg-gradient-to-br from-[#1B4332] to-[#0F2A1F] rounded-2xl p-6 text-white">
            <div className="text-3xl mb-3">🌽</div>
            <h3 className="font-['Fraunces'] font-bold text-lg mb-2">Tu tienda en línea</h3>
            <p className="text-white/70 text-sm mb-4">
              Revisa cómo se ve tu tienda para tus clientes
            </p>
            <Link
              href="/tienda"
              target="_blank"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full
                       bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332]
                       font-semibold text-sm hover:shadow-lg transition-all"
            >
              Visitar tienda
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
