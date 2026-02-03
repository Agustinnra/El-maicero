// ============================================
// RUTA: src/components/TiendaHeader.jsx
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';

export default function TiendaHeader({ categorias = [], categoriaActual = '' }) {
  const router = useRouter();
  const { totalItems, setAbierto } = useCart();
  const [busqueda, setBusqueda] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (busqueda.trim()) {
      router.push(`/tienda?buscar=${encodeURIComponent(busqueda.trim())}`);
    }
  };

  return (
    <>
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#1B4332] to-[#2D6A4F] text-white text-center py-2 px-4">
        <p className="text-sm font-medium tracking-wide">
          <span className="inline-block animate-pulse mr-2">🌿</span>
          Productos 100% naturales — Envíos a domicilio en CDMX
        </p>
      </div>

      {/* Main Header */}
      <header 
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-white/95 backdrop-blur-md shadow-md' 
            : 'bg-[#FDFBF7]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/tienda" className="flex items-center gap-3 group">
              <div className="relative w-12 h-12 transition-transform group-hover:scale-105">
                <Image
                  src="/logo.png"
                  alt="El Maicero"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-xl text-[#1B4332] leading-tight" style={{fontFamily: 'Fraunces, Georgia, serif'}}>
                  El Maicero
                </h1>
                <p className="text-xs text-[#7CB97A] font-medium tracking-wider uppercase">
                  Natural & Saludable
                </p>
              </div>
            </Link>

            {/* Search Bar - Desktop */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full group">
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="¿Qué estás buscando?"
                  className="w-full pl-12 pr-4 py-3 rounded-full bg-white border-2 border-[#E8E2D9] 
                           focus:border-[#7CB97A] focus:ring-4 focus:ring-[#7CB97A]/10 
                           transition-all duration-200 text-[#2C2416] placeholder:text-[#8B7355]"
                />
                <svg 
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B7355] group-focus-within:text-[#7CB97A] transition-colors"
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* WhatsApp Button */}
              <a
                href="https://wa.me/5215565255451"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold
                         bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332]
                         hover:shadow-lg hover:shadow-[#F4B942]/30 hover:-translate-y-0.5
                         transition-all duration-300"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                </svg>
                Pedir por WhatsApp
              </a>

              {/* Cart Button */}
              <button
                onClick={() => setAbierto(true)}
                className="relative flex items-center justify-center w-12 h-12 rounded-full
                         bg-[#1B4332] text-white hover:bg-[#2D6A4F] 
                         transition-all duration-300 hover:scale-105"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-6 h-6 flex items-center justify-center
                                 bg-[#F4B942] text-[#1B4332] text-xs font-bold rounded-full
                                 animate-pulse shadow-lg">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden flex items-center justify-center w-12 h-12 rounded-full
                         bg-[#F5F0E8] text-[#1B4332] hover:bg-[#E8E2D9] transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {menuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Categories Nav - Desktop */}
          <nav className="hidden md:block border-t border-[#E8E2D9] -mx-4 px-4">
            <ul className="flex items-center gap-1 py-2 overflow-x-auto scrollbar-hide">
              <li>
                <Link
                  href="/tienda"
                  className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                    ${!categoriaActual 
                      ? 'bg-[#7CB97A] text-white' 
                      : 'text-[#2C2416] hover:bg-[#7CB97A]/10 hover:text-[#1B4332]'
                    }`}
                >
                  Todos
                </Link>
              </li>
              {categorias.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/tienda/categoria/${cat.slug}`}
                    className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                      ${categoriaActual === cat.slug
                        ? 'bg-[#7CB97A] text-white'
                        : 'text-[#2C2416] hover:bg-[#7CB97A]/10 hover:text-[#1B4332]'
                      }`}
                  >
                    {cat.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white border-t border-[#E8E2D9] shadow-lg animate-fade-in">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="p-4 border-b border-[#E8E2D9]">
              <div className="relative">
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar productos..."
                  className="w-full pl-12 pr-4 py-3 rounded-full bg-[#F5F0E8] border-2 border-transparent
                           focus:border-[#7CB97A] focus:bg-white transition-all duration-200"
                />
                <svg 
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B7355]"
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </form>

            {/* Mobile Categories */}
            <div className="p-4">
              <p className="text-xs font-semibold text-[#8B7355] uppercase tracking-wider mb-3">
                Categorías
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/tienda"
                  onClick={() => setMenuOpen(false)}
                  className={`px-4 py-2 rounded-full text-sm font-medium
                    ${!categoriaActual ? 'bg-[#7CB97A] text-white' : 'bg-[#F5F0E8] text-[#2C2416]'}`}
                >
                  Todos
                </Link>
                {categorias.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/tienda/categoria/${cat.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors
                      ${categoriaActual === cat.slug 
                        ? 'bg-[#7CB97A] text-white' 
                        : 'bg-[#F5F0E8] text-[#2C2416] hover:bg-[#7CB97A]/10'
                      }`}
                  >
                    {cat.nombre}
                  </Link>
                ))}
              </div>
            </div>

            {/* Mobile WhatsApp */}
            <div className="p-4 border-t border-[#E8E2D9]">
              <a
                href="https://wa.me/5215565255451"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-full font-semibold
                         bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332]"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                </svg>
                Pedir por WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
