// ============================================
// RUTA: src/app/tienda/page.js
// ============================================
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import TiendaHeader from '@/components/TiendaHeader';
import ProductoCard from '@/components/ProductoCard';

// Iconos para categorías
const categoryIcons = {
  'keto': '🥑',
  'nopal': '🌵',
  'comida': '🍲',
  'jugo': '🧃',
  'snack': '🍪',
  'salsa': '🌶️',
  'kit': '📦',
  'skincare': '✨',
  'cuidado': '🧴',
  'complemento': '🥤',
  'default': '🌿'
};

function getCategoryIcon(nombre) {
  const lower = nombre.toLowerCase();
  for (const [key, icon] of Object.entries(categoryIcons)) {
    if (lower.includes(key)) return icon;
  }
  return categoryIcons.default;
}

function TiendaContent() {
  const searchParams = useSearchParams();
  const buscar = searchParams.get('buscar') || '';

  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [orden, setOrden] = useState('az');

  useEffect(() => {
    setCargando(true);
    Promise.all([
      fetch('/api/public/categorias').then(r => r.json()),
      fetch(`/api/public/productos${buscar ? `?buscar=${encodeURIComponent(buscar)}` : ''}`).then(r => r.json()),
    ]).then(([catData, prodData]) => {
      setCategorias(catData.categorias || []);
      setProductos(prodData.productos || []);
      setCargando(false);
    });
  }, [buscar]);

  // Ordenar productos
  const productosOrdenados = [...productos].sort((a, b) => {
    switch (orden) {
      case 'az':
        return a.nombre.localeCompare(b.nombre, 'es');
      case 'za':
        return b.nombre.localeCompare(a.nombre, 'es');
      case 'precio-asc':
        return parseFloat(a.precio_oferta || a.precio) - parseFloat(b.precio_oferta || b.precio);
      case 'precio-desc':
        return parseFloat(b.precio_oferta || b.precio) - parseFloat(a.precio_oferta || a.precio);
      case 'destacados':
        return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0);
      default:
        return 0;
    }
  });

  return (
    <>
      <TiendaHeader categorias={categorias} />

      {/* Hero Section */}
      {!buscar && (
        <section className="relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#1B4332] via-[#2D6A4F] to-[#1B4332]">
            <div className="absolute inset-0 opacity-10">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <pattern id="grain" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                    <circle cx="25" cy="25" r="1" fill="#7CB97A" />
                    <circle cx="75" cy="75" r="1" fill="#7CB97A" />
                    <circle cx="50" cy="10" r="0.5" fill="#F4B942" />
                    <circle cx="10" cy="60" r="0.5" fill="#F4B942" />
                    <circle cx="90" cy="40" r="0.5" fill="#F4B942" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#grain)" />
              </svg>
            </div>
            {/* Decorative Elements */}
            <div className="absolute top-10 right-10 w-64 h-64 bg-[#7CB97A]/10 rounded-full blur-3xl" />
            <div className="absolute bottom-10 left-10 w-48 h-48 bg-[#F4B942]/10 rounded-full blur-3xl" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* Content */}
              <div className="text-white">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm mb-6 animate-fade-in-up">
                  <span className="text-[#F4B942]">🌽</span>
                  <span className="text-sm font-medium">El Maicero — Desde 2020</span>
                </div>
                
                <h2 className="font-['Fraunces'] text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 animate-fade-in-up" style={{animationDelay: '100ms'}}>
                  Productos naturales
                  <br />
                  <span className="text-[#7CB97A]">para tu bienestar</span>
                </h2>
                
                <p className="text-lg text-white/80 mb-8 max-w-lg leading-relaxed animate-fade-in-up" style={{animationDelay: '200ms'}}>
                  Tortillas de nopal y linaza, productos keto sin maíz, comidas preparadas, 
                  jugos naturales y más. Todo hecho con ingredientes 100% naturales.
                </p>

                <div className="flex flex-wrap gap-4 animate-fade-in-up" style={{animationDelay: '300ms'}}>
                  <a 
                    href="#productos" 
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold
                             bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332]
                             hover:shadow-xl hover:shadow-[#F4B942]/30 hover:-translate-y-1
                             transition-all duration-300"
                  >
                    Ver productos
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </a>
                  <a 
                    href="https://wa.me/5215540636258" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold
                             border-2 border-white/30 text-white hover:bg-white/10
                             transition-all duration-300"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                    </svg>
                    Pedir por WhatsApp
                  </a>
                </div>

                {/* Trust Badges */}
                <div className="flex flex-wrap gap-6 mt-10 pt-8 border-t border-white/10 animate-fade-in-up" style={{animationDelay: '400ms'}}>
                  <div className="flex items-center gap-2 text-sm text-white/70">
                    <span className="text-[#7CB97A]">✓</span> Envíos a CDMX
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white/70">
                    <span className="text-[#7CB97A]">✓</span> 100% Natural
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white/70">
                    <span className="text-[#7CB97A]">✓</span> Sin conservadores
                  </div>
                </div>
              </div>

              {/* Hero Image/Visual */}
              <div className="hidden md:flex justify-center">
                <div className="relative">
                  {/* Floating product images would go here */}
                  <div className="w-80 h-80 rounded-full bg-gradient-to-br from-[#7CB97A]/30 to-transparent flex items-center justify-center">
                    <div className="relative w-48 h-48">
                      <Image
                        src="/logo.png"
                        alt="El Maicero"
                        fill
                        className="object-contain animate-float"
                      />
                    </div>
                  </div>
                  {/* Decorative dots */}
                  <div className="absolute top-0 right-0 w-4 h-4 bg-[#F4B942] rounded-full animate-pulse" />
                  <div className="absolute bottom-10 left-0 w-3 h-3 bg-[#7CB97A] rounded-full animate-pulse" style={{animationDelay: '500ms'}} />
                  <div className="absolute top-20 left-10 w-2 h-2 bg-white/50 rounded-full animate-pulse" style={{animationDelay: '1000ms'}} />
                </div>
              </div>
            </div>
          </div>

          {/* Wave Divider */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 100" fill="none" className="w-full">
              <path d="M0 50L48 45.7C96 41 192 33 288 35.2C384 37 480 50 576 55.8C672 62 768 60 864 53.3C960 47 1056 35 1152 33.3C1248 32 1344 40 1392 44.2L1440 48V100H1392C1344 100 1248 100 1152 100C1056 100 960 100 864 100C768 100 672 100 576 100C480 100 384 100 288 100C192 100 96 100 48 100H0V50Z" fill="#FDFBF7"/>
            </svg>
          </div>
        </section>
      )}

      <main className="max-w-7xl mx-auto px-4 py-12" id="productos">

        {/* Búsqueda activa */}
        {buscar && (
          <div className="mb-8">
            <h2 className="font-['Fraunces'] text-2xl font-bold text-[#1B4332]">
              Resultados para "{buscar}"
            </h2>
            <p className="text-[#8B7355] mt-1">
              {productos.length} producto{productos.length !== 1 ? 's' : ''} encontrado{productos.length !== 1 ? 's' : ''}
            </p>
            <Link href="/tienda" className="inline-flex items-center gap-1 text-[#7CB97A] text-sm mt-2 hover:underline">
              ← Ver todos los productos
            </Link>
          </div>
        )}

        {/* Categorías Grid */}
        {!buscar && categorias.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-['Fraunces'] text-2xl font-bold text-[#1B4332]">
                Categorías
              </h2>
              <Link href="/tienda/categorias" className="text-sm text-[#7CB97A] hover:underline">
                Ver todas →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 stagger-children">
              {categorias.map((cat, index) => (
                <Link 
                  key={cat.id} 
                  href={`/tienda/categoria/${cat.slug}`}
                  className="group relative bg-white rounded-2xl p-6 text-center border-2 border-[#E8E2D9]
                           hover:border-[#7CB97A] hover:shadow-lg transition-all duration-300
                           animate-fade-in-up"
                  style={{animationDelay: `${index * 50}ms`}}
                >
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                    {getCategoryIcon(cat.nombre)}
                  </div>
                  <h3 className="font-semibold text-[#2C2416] group-hover:text-[#1B4332] transition-colors">
                    {cat.nombre}
                  </h3>
                  <p className="text-xs text-[#8B7355] mt-1">
                    {cat.total_productos} productos
                  </p>
                  {/* Hover accent */}
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#7CB97A] to-[#F4B942] 
                                rounded-b-2xl transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Productos Grid */}
        <section>
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            {!buscar && (
              <h2 className="font-['Fraunces'] text-2xl font-bold text-[#1B4332]">
                Todos los productos
              </h2>
            )}

            {productos.length > 0 && (
              <div className="flex items-center gap-3 ml-auto">
                <span className="text-sm text-[#8B7355]">Ordenar:</span>
                <select 
                  value={orden} 
                  onChange={(e) => setOrden(e.target.value)}
                  className="text-sm border-2 border-[#E8E2D9] rounded-xl px-4 py-2 bg-white
                           focus:border-[#7CB97A] focus:ring-2 focus:ring-[#7CB97A]/20 transition-all"
                >
                  <option value="az">A → Z</option>
                  <option value="za">Z → A</option>
                  <option value="precio-asc">Precio: menor a mayor</option>
                  <option value="precio-desc">Precio: mayor a menor</option>
                  <option value="destacados">Destacados primero</option>
                </select>
                <span className="text-sm text-[#8B7355] hidden sm:inline">
                  {productos.length} productos
                </span>
              </div>
            )}
          </div>

          {cargando ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border-2 border-[#E8E2D9] animate-pulse">
                  <div className="aspect-square bg-[#F5F0E8]" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 bg-[#E8E2D9] rounded w-1/3" />
                    <div className="h-5 bg-[#E8E2D9] rounded w-3/4" />
                    <div className="h-6 bg-[#E8E2D9] rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : productos.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-xl text-[#2C2416] font-medium">No se encontraron productos</p>
              <p className="text-[#8B7355] mt-2">Intenta con otra búsqueda</p>
              {buscar && (
                <Link 
                  href="/tienda" 
                  className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full
                           bg-[#7CB97A] text-white font-semibold hover:bg-[#5A9A58] transition-colors"
                >
                  ← Ver todos los productos
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 stagger-children">
              {productosOrdenados.map((prod, index) => (
                <div key={prod.id} className="animate-fade-in-up" style={{animationDelay: `${index * 30}ms`}}>
                  <ProductoCard producto={prod} />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#1B4332] text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative w-12 h-12">
                  <Image
                    src="/logo.png"
                    alt="El Maicero"
                    fill
                    className="object-contain brightness-0 invert"
                  />
                </div>
                <div>
                  <h3 className="font-['Fraunces'] font-bold text-xl">El Maicero</h3>
                  <p className="text-[#7CB97A] text-xs uppercase tracking-wider">Natural & Saludable</p>
                </div>
              </div>
              <p className="text-white/70 leading-relaxed max-w-md">
                Productos naturales y saludables para toda la familia. Tortillas artesanales, 
                productos keto, comidas preparadas y más. Todo hecho con amor e ingredientes 100% naturales.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-semibold mb-4 text-[#7CB97A]">Categorías</h4>
              <ul className="space-y-2">
                {categorias.slice(0, 5).map(cat => (
                  <li key={cat.id}>
                    <Link 
                      href={`/tienda/categoria/${cat.slug}`}
                      className="text-white/70 hover:text-white transition-colors"
                    >
                      {cat.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-4 text-[#7CB97A]">Contacto</h4>
              <ul className="space-y-3">
                <li>
                  <a 
                    href="https://wa.me/5215540636258" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full
                             bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332] font-semibold
                             hover:shadow-lg hover:shadow-[#F4B942]/20 transition-all"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                    </svg>
                    WhatsApp
                  </a>
                </li>
                <li className="text-white/70 text-sm">
                  📍 Portales Norte, CDMX
                </li>
                <li className="text-white/70 text-sm">
                  🕐 Lun-Dom 10am-8pm
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 mt-12 pt-8 text-center">
            <p className="text-white/50 text-sm">
              © {new Date().getFullYear()} El Maicero. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>

      {/* WhatsApp Floating Button - Mobile */}
      <a 
        href="https://wa.me/5215540636258" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 w-16 h-16 flex items-center justify-center
                 bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332]
                 rounded-full shadow-xl shadow-[#F4B942]/30
                 hover:scale-110 transition-transform duration-300
                 sm:hidden z-50 animate-pulse-gold"
      >
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
        </svg>
      </a>
    </>
  );
}

export default function TiendaPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#7CB97A] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#8B7355]">Cargando tienda...</p>
        </div>
      </div>
    }>
      <TiendaContent />
    </Suspense>
  );
}
