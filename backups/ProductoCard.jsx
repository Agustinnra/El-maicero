// ============================================
// RUTA: src/components/ProductoCard.jsx
// ============================================
'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useState } from 'react';

export default function ProductoCard({ producto }) {
  const { agregar } = useCart();
  const [agregado, setAgregado] = useState(false);

  // Extraer imagen
  const getImagen = () => {
    if (producto.imagen_principal) return producto.imagen_principal;
    if (producto.imagenes && producto.imagenes.length > 0) {
      const principal = producto.imagenes.find(i => i.es_principal);
      const img = principal || producto.imagenes[0];
      return typeof img === 'string' ? img : img?.url;
    }
    return null;
  };

  const imagen = getImagen();

  const tieneOferta = producto.precio_oferta && parseFloat(producto.precio_oferta) > 0
    && parseFloat(producto.precio_oferta) < parseFloat(producto.precio);

  const descuento = tieneOferta
    ? Math.round((1 - parseFloat(producto.precio_oferta) / parseFloat(producto.precio)) * 100)
    : 0;

  const handleAgregar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    agregar(producto);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1200);
  };

  return (
    <Link href={`/tienda/producto/${producto.slug}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 flex flex-col">

      {/* Imagen */}
      <div className="relative aspect-square bg-stone-100 overflow-hidden">
        {imagen ? (
          <img src={imagen} alt={producto.nombre}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-stone-300">
            🌿
          </div>
        )}

        {tieneOferta && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{descuento}%
          </span>
        )}

        {producto.destacado && (
          <span className="absolute top-2 right-2 bg-amber-400 text-amber-900 text-xs font-bold px-2 py-1 rounded-full">
            ⭐ Popular
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        {producto.categoria_nombre && (
          <span className="text-[10px] uppercase tracking-widest text-green-600 font-medium mb-1">
            {producto.categoria_nombre}
          </span>
        )}

        <h3 className="text-sm font-semibold text-gray-800 leading-snug mb-1 group-hover:text-green-700 transition-colors line-clamp-2">
          {producto.nombre}
        </h3>

        {producto.descripcion_corta && (
          <p className="text-xs text-gray-500 mb-2 line-clamp-2 flex-1">
            {producto.descripcion_corta}
          </p>
        )}

        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-baseline gap-2">
            {tieneOferta ? (
              <>
                <span className="text-lg font-bold text-green-700">${parseFloat(producto.precio_oferta).toFixed(0)}</span>
                <span className="text-sm text-gray-400 line-through">${parseFloat(producto.precio).toFixed(0)}</span>
              </>
            ) : (
              <span className="text-lg font-bold text-green-700">${parseFloat(producto.precio).toFixed(0)}</span>
            )}
          </div>

          {/* Botón agregar */}
          <button
            onClick={handleAgregar}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm transition-all ${
              agregado
                ? 'bg-green-500 scale-110'
                : 'bg-green-600 hover:bg-green-700 hover:scale-105'
            }`}
          >
            {agregado ? '✓' : '+'}
          </button>
        </div>
      </div>
    </Link>
  );
}
