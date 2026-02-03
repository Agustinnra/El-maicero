'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/categorias', label: 'Categorías', icon: '📁' },
  { href: '/admin/productos', label: 'Productos', icon: '📦' },
  { href: '/admin/pedidos', label: 'Pedidos', icon: '🛒' },
  { href: '/admin/equipo', label: 'Equipo', icon: '👥' },
  { href: '/admin/config', label: 'Configuración', icon: '⚙️' },
];

export default function AdminSidebar({ negocio, usuario }) {
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch('/api/auth/login', { method: 'DELETE' });
    window.location.href = '/admin/login';
  };

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
      {/* Logo / Nombre negocio */}
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-bold truncate">{negocio?.nombre || 'WhiteLabel'}</h2>
        <p className="text-xs text-gray-400 truncate">{usuario?.email}</p>
      </div>

      {/* Menú */}
      <nav className="flex-1 p-3">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/admin' && pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Cerrar sesión */}
      <div className="p-3 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
        >
          <span className="text-lg">🚪</span>
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
