// ============================================
// RUTA: src/app/tienda/categoria/[slug]/page.js
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import TiendaHeader from '@/components/TiendaHeader';
import ProductoCard from '@/components/ProductoCard';

export default function CategoriaPage() {
  const { slug } = useParams();
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [nombreCategoria, setNombreCategoria] = useState('');
  const [orden, setOrden] = useState('az');

  useEffect(() => {
    setCargando(true);
    Promise.all([
      fetch('/api/public/categorias').then(r => r.json()),
      fetch(`/api/public/productos?categoria=${slug}`).then(r => r.json()),
    ]).then(([catData, prodData]) => {
      const cats = catData.categorias || [];
      setCategorias(cats);
      setProductos(prodData.productos || []);
      const cat = cats.find(c => c.slug === slug);
      setNombreCategoria(cat ? cat.nombre : slug);
      setCargando(false);
    });
  }, [slug]);

  const productosOrdenados = [...productos].sort((a, b) => {
    switch (orden) {
      case 'az': return a.nombre.localeCompare(b.nombre, 'es');
      case 'za': return b.nombre.localeCompare(a.nombre, 'es');
      case 'precio-asc': return parseFloat(a.precio_oferta || a.precio) - parseFloat(b.precio_oferta || b.precio);
      case 'precio-desc': return parseFloat(b.precio_oferta || b.precio) - parseFloat(a.precio_oferta || a.precio);
      case 'destacados': return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0);
      default: return 0;
    }
  });

  return (
    <>
      <TiendaHeader categorias={categorias} categoriaActual={slug} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-4">
          <a href="/tienda" className="hover:text-green-700">Inicio</a>
          <span className="mx-2">/</span>
          <span className="text-gray-800 font-medium">{nombreCategoria}</span>
        </nav>

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-2xl font-bold text-gray-800">{nombreCategoria}</h1>

          {productos.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Ordenar:</span>
              <select value={orden} onChange={(e) => setOrden(e.target.value)}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:ring-2 focus:ring-green-500 focus:border-transparent">
                <option value="az">A → Z</option>
                <option value="za">Z → A</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
                <option value="destacados">Destacados primero</option>
              </select>
              <span className="text-xs text-gray-400">{productos.length} productos</span>
            </div>
          )}
        </div>

        {cargando ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                <div className="aspect-square bg-stone-200" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-stone-200 rounded w-1/3" />
                  <div className="h-4 bg-stone-200 rounded w-3/4" />
                  <div className="h-5 bg-stone-200 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : productos.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-gray-500">No hay productos en esta categoría</p>
            <a href="/tienda" className="text-green-600 text-sm mt-2 inline-block hover:underline">← Ver todos</a>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {productosOrdenados.map(prod => (
              <ProductoCard key={prod.id} producto={prod} />
            ))}
          </div>
        )}
      </main>

      {/* WhatsApp floating - mobile */}
      <a href="https://wa.me/5215512345678" target="_blank" rel="noopener noreferrer"
        className="fixed bottom-4 right-4 bg-green-500 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition-colors sm:hidden z-50">
        <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492l4.632-1.467A11.932 11.932 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75c-2.171 0-4.178-.683-5.827-1.845l-.418-.248-2.746.87.913-2.659-.273-.433A9.708 9.708 0 012.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75z"/></svg>
      </a>
    </>
  );
}
