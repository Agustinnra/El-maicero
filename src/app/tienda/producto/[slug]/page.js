// ============================================
// RUTA: src/app/tienda/producto/[slug]/page.js
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import TiendaHeader from '@/components/TiendaHeader';
import ProductoCard from '@/components/ProductoCard';

export default function ProductoDetallePage() {
  const { slug } = useParams();
  const [categorias, setCategorias] = useState([]);
  const [producto, setProducto] = useState(null);
  const [relacionados, setRelacionados] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setCargando(true);
    Promise.all([
      fetch('/api/public/categorias').then(r => r.json()),
      fetch(`/api/public/producto/${slug}`).then(r => r.json()),
    ]).then(([catData, prodData]) => {
      setCategorias(catData.categorias || []);
      setProducto(prodData.producto || null);
      setRelacionados(prodData.relacionados || []);
      setCargando(false);
    });
  }, [slug]);

  if (cargando) {
    return (
      <>
        <TiendaHeader categorias={[]} />
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="animate-pulse grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="aspect-square bg-stone-200 rounded-2xl" />
            <div className="space-y-4 py-4">
              <div className="h-4 bg-stone-200 rounded w-1/4" />
              <div className="h-8 bg-stone-200 rounded w-3/4" />
              <div className="h-6 bg-stone-200 rounded w-1/3" />
              <div className="h-20 bg-stone-200 rounded" />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!producto) {
    return (
      <>
        <TiendaHeader categorias={categorias} />
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <p className="text-4xl mb-3">😕</p>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Producto no encontrado</h2>
          <Link href="/tienda" className="text-green-600 hover:underline">← Volver a la tienda</Link>
        </div>
      </>
    );
  }

  const tieneOferta = producto.precio_oferta && parseFloat(producto.precio_oferta) > 0
    && parseFloat(producto.precio_oferta) < parseFloat(producto.precio);
  const descuento = tieneOferta
    ? Math.round((1 - parseFloat(producto.precio_oferta) / parseFloat(producto.precio)) * 100)
    : 0;

  const emoji = producto.categoria_nombre?.includes('Keto') ? '🥑' :
    producto.categoria_nombre?.includes('Nopal') ? '🌵' :
    producto.categoria_nombre?.includes('Comida') ? '🍲' :
    producto.categoria_nombre?.includes('Jugo') ? '🧃' :
    producto.categoria_nombre?.includes('Snack') ? '🍪' :
    producto.categoria_nombre?.includes('Salsa') ? '🌶️' :
    producto.categoria_nombre?.includes('Kit') ? '📦' :
    producto.categoria_nombre?.includes('Skincare') ? '✨' :
    producto.categoria_nombre?.includes('Cuidado') ? '🧴' :
    producto.categoria_nombre?.includes('Complemento') ? '🥤' : '🌿';

  // Mensaje WhatsApp
  const mensajeWA = encodeURIComponent(
    `¡Hola! 🌽 Me interesa el producto:\n\n*${producto.nombre}*\n💰 $${tieneOferta ? parseFloat(producto.precio_oferta).toFixed(0) : parseFloat(producto.precio).toFixed(0)}\n\n¿Está disponible?`
  );

  return (
    <>
      <TiendaHeader categorias={categorias} categoriaActual={producto.categoria_slug} />

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6">
          <Link href="/tienda" className="hover:text-green-700">Inicio</Link>
          <span className="mx-2">/</span>
          {producto.categoria_slug && (
            <>
              <Link href={`/tienda/categoria/${producto.categoria_slug}`} className="hover:text-green-700">
                {producto.categoria_nombre}
              </Link>
              <span className="mx-2">/</span>
            </>
          )}
          <span className="text-gray-800">{producto.nombre}</span>
        </nav>

        {/* Producto */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Imagen placeholder */}
          <div className="aspect-square bg-gradient-to-br from-green-50 to-stone-100 rounded-2xl flex items-center justify-center">
            <span className="text-8xl">{emoji}</span>
          </div>

          {/* Info */}
          <div className="py-2">
            {producto.categoria_nombre && (
              <Link href={`/tienda/categoria/${producto.categoria_slug}`}
                className="text-xs uppercase tracking-widest text-green-600 font-medium hover:text-green-800">
                {producto.categoria_nombre}
              </Link>
            )}

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1 mb-4">
              {producto.nombre}
            </h1>

            {/* Precio */}
            <div className="flex items-baseline gap-3 mb-6">
              {tieneOferta ? (
                <>
                  <span className="text-3xl font-bold text-green-700">
                    ${parseFloat(producto.precio_oferta).toFixed(0)}
                  </span>
                  <span className="text-xl text-gray-400 line-through">
                    ${parseFloat(producto.precio).toFixed(0)}
                  </span>
                  <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-0.5 rounded-full">
                    -{descuento}%
                  </span>
                </>
              ) : (
                <span className="text-3xl font-bold text-green-700">
                  ${parseFloat(producto.precio).toFixed(0)}
                </span>
              )}
            </div>

            {/* Botón WhatsApp */}
            <a href={`https://wa.me/5215512345678?text=${mensajeWA}`}
              target="_blank" rel="noopener noreferrer"
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-green-600 text-white px-8 py-3.5 rounded-full font-medium text-base hover:bg-green-700 transition-colors shadow-lg shadow-green-200 mb-6">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492l4.632-1.467A11.932 11.932 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75c-2.171 0-4.178-.683-5.827-1.845l-.418-.248-2.746.87.913-2.659-.273-.433A9.708 9.708 0 012.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75z"/></svg>
              Pedir por WhatsApp
            </a>

            {/* Descripción */}
            {producto.descripcion && (
              <div className="border-t pt-6">
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Descripción</h3>
                <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                  {producto.descripcion}
                </div>
              </div>
            )}

            {/* Tags */}
            {producto.tags && (
              <div className="mt-4 flex gap-2 flex-wrap">
                {producto.tags.split(',').map((tag, i) => (
                  <span key={i} className="bg-stone-100 text-stone-600 text-xs px-2 py-1 rounded-full">
                    {tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Relacionados */}
        {relacionados.length > 0 && (
          <section className="border-t pt-10">
            <h2 className="text-xl font-bold text-gray-800 mb-4">También te puede interesar</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relacionados.map(prod => (
                <ProductoCard key={prod.id} producto={prod} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* WhatsApp floating - mobile */}
      <a href={`https://wa.me/5215512345678?text=${mensajeWA}`} target="_blank" rel="noopener noreferrer"
        className="fixed bottom-4 right-4 bg-green-500 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition-colors sm:hidden z-50">
        <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492l4.632-1.467A11.932 11.932 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75c-2.171 0-4.178-.683-5.827-1.845l-.418-.248-2.746.87.913-2.659-.273-.433A9.708 9.708 0 012.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75z"/></svg>
      </a>
    </>
  );
}
