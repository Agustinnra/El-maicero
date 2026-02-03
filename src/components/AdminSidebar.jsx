// ============================================
// RUTA: src/components/AdminSidebar.jsx
// ============================================
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

const menuItems = [
  { 
    href: '/admin', 
    label: 'Dashboard', 
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
    exact: true
  },
  { 
    href: '/admin/categorias', 
    label: 'Categorías', 
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    )
  },
  { 
    href: '/admin/productos', 
    label: 'Productos', 
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    )
  },
  { 
    href: '/admin/pedidos', 
    label: 'Pedidos', 
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    )
  },
  { 
    href: '/admin/equipo', 
    label: 'Equipo', 
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    )
  },
  { 
    href: '/admin/configuracion', 
    label: 'Configuración', 
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    )
  },
];

export default function AdminSidebar({ negocio, usuario }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const isActive = (href, exact = false) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <aside 
      className={`${collapsed ? 'w-20' : 'w-72'} min-h-screen transition-all duration-300 flex flex-col relative`}
      style={{ background: 'linear-gradient(180deg, #1B4332 0%, #0F2A1F 100%)' }}
    >
      {/* Header */}
      <div className={`p-6 ${collapsed ? 'px-4' : ''}`}>
        <Link href="/admin" className="flex items-center gap-3">
          <div className="relative w-10 h-10 flex-shrink-0 bg-white/10 rounded-lg p-1">
            <Image
              src="/logo.png"
              alt={negocio?.nombre || 'El Maicero'}
              fill
              className="object-contain"
            />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="font-bold text-white text-lg leading-tight truncate">
                {negocio?.nombre || 'El Maicero'}
              </h1>
              <p className="text-[#7CB97A] text-xs uppercase tracking-wider">
                Admin Panel
              </p>
            </div>
          )}
        </Link>
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute top-6 -right-3 w-6 h-6 bg-[#7CB97A] rounded-full flex items-center justify-center
                   text-[#1B4332] shadow-lg hover:bg-[#F4B942] transition-colors z-10"
      >
        <svg className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Navigation */}
      <nav className={`flex-1 px-4 ${collapsed ? 'px-2' : ''}`}>
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                             ${collapsed ? 'justify-center px-3' : ''}
                             ${active 
                               ? 'bg-[#7CB97A] text-[#0F2A1F] font-semibold shadow-lg' 
                               : 'text-white/70 hover:bg-white/10 hover:text-white'
                             }`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className={active ? 'text-[#0F2A1F]' : ''}>
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="flex-1">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Quick Actions */}
      {!collapsed && (
        <div className="px-4 mb-4">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Acceso rápido</p>
            <Link
              href="/admin/productos/nuevo"
              className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl
                       bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332] 
                       font-semibold text-sm hover:shadow-lg hover:shadow-[#F4B942]/20 
                       transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nuevo producto
            </Link>
            <Link
              href="/tienda"
              target="_blank"
              className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl mt-2
                       border border-white/20 text-white/80 hover:bg-white/10
                       text-sm transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Ver tienda
            </Link>
          </div>
        </div>
      )}

      {/* User Section */}
      <div className={`p-4 border-t border-white/10 ${collapsed ? 'px-2' : ''}`}>
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7CB97A] to-[#F4B942] 
                         flex items-center justify-center text-[#1B4332] font-bold flex-shrink-0">
            {usuario?.nombre?.charAt(0).toUpperCase() || 'U'}
          </div>
          
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">
                {usuario?.nombre || 'Usuario'}
              </p>
              <p className="text-white/50 text-xs truncate">
                {usuario?.email}
              </p>
            </div>
          )}

          {!collapsed && (
            <button
              onClick={handleLogout}
              className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              title="Cerrar sesión"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          )}
        </div>

        {collapsed && (
          <button
            onClick={handleLogout}
            className="w-full mt-3 p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-lg transition-colors flex justify-center"
            title="Cerrar sesión"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        )}
      </div>
    </aside>
  );
}
