// ============================================
// RUTA: src/components/TiendaHeader.jsx
// ============================================
'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function TiendaHeader({ categorias = [], categoriaActual = '' }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const buscar = (e) => {
    e.preventDefault();
    if (busqueda.trim()) {
      window.location.href = `/tienda?buscar=${encodeURIComponent(busqueda.trim())}`;
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-green-800 text-green-100 text-xs py-1.5 text-center tracking-wide">
        🌿 Productos 100% naturales — Envíos a domicilio
      </div>

      {/* Main header */}
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/tienda" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl">🌽</span>
            <div>
              <h1 className="text-lg font-bold text-green-900 leading-tight">El Maicero</h1>
              <p className="text-[10px] text-green-600 -mt-0.5 tracking-widest uppercase">Natural & Saludable</p>
            </div>
          </Link>

          {/* Search - desktop */}
          <form onSubmit={buscar} className="hidden md:flex flex-1 max-w-md">
            <div className="relative w-full">
              <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                placeholder="¿Qué estás buscando?"
                className="w-full pl-4 pr-10 py-2 border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent bg-stone-50" />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-600">
                🔍
              </button>
            </div>
          </form>

          {/* WhatsApp + Menu */}
          <div className="flex items-center gap-3">
            <a href="https://wa.me/5215512345678" target="_blank" rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 bg-green-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-green-700 transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492l4.632-1.467A11.932 11.932 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75c-2.171 0-4.178-.683-5.827-1.845l-.418-.248-2.746.87.913-2.659-.273-.433A9.708 9.708 0 012.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75z"/></svg>
              Pedir por WhatsApp
            </a>
            <button onClick={() => setMenuAbierto(!menuAbierto)}
              className="md:hidden p-2 text-gray-600 hover:text-green-700">
              {menuAbierto ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Search - mobile */}
        <form onSubmit={buscar} className="md:hidden mt-3">
          <div className="relative w-full">
            <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
              placeholder="¿Qué estás buscando?"
              className="w-full pl-4 pr-10 py-2 border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent bg-stone-50" />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</button>
          </div>
        </form>
      </div>

      {/* Categories nav - desktop */}
      {categorias.length > 0 && (
        <nav className="hidden md:block border-t border-gray-100 bg-white">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex gap-1 overflow-x-auto py-2">
              <Link href="/tienda"
                className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                  !categoriaActual ? 'bg-green-700 text-white' : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
                }`}>
                Todos
              </Link>
              {categorias.map(cat => (
                <Link key={cat.id} href={`/tienda/categoria/${cat.slug}`}
                  className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                    categoriaActual === cat.slug ? 'bg-green-700 text-white' : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
                  }`}>
                  {cat.nombre}
                </Link>
              ))}
            </div>
          </div>
        </nav>
      )}

      {/* Mobile menu */}
      {menuAbierto && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          <Link href="/tienda" onClick={() => setMenuAbierto(false)}
            className={`block px-3 py-2 rounded-lg text-sm ${!categoriaActual ? 'bg-green-50 text-green-800 font-medium' : 'text-gray-700'}`}>
            🏠 Todos los productos
          </Link>
          {categorias.map(cat => (
            <Link key={cat.id} href={`/tienda/categoria/${cat.slug}`} onClick={() => setMenuAbierto(false)}
              className={`block px-3 py-2 rounded-lg text-sm ${
                categoriaActual === cat.slug ? 'bg-green-50 text-green-800 font-medium' : 'text-gray-700'
              }`}>
              {cat.nombre} <span className="text-gray-400 text-xs">({cat.total_productos})</span>
            </Link>
          ))}
          <hr className="my-2" />
          <a href="https://wa.me/5215512345678" target="_blank" rel="noopener noreferrer"
            className="block px-3 py-2 text-green-700 font-medium text-sm">
            📱 Pedir por WhatsApp
          </a>
        </div>
      )}
    </header>
  );
}