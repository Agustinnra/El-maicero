// ============================================
// RUTA: src/components/ProductoCard.jsx
// ============================================
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useState } from 'react';

export default function ProductoCard({ producto }) {
  const { agregar } = useCart();
  const [imageError, setImageError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const precioFinal = producto.precio_oferta && parseFloat(producto.precio_oferta) > 0 && parseFloat(producto.precio_oferta) < parseFloat(producto.precio)
    ? producto.precio_oferta 
    : producto.precio;
  const tieneDescuento = producto.precio_oferta && parseFloat(producto.precio_oferta) > 0 && parseFloat(producto.precio_oferta) < parseFloat(producto.precio);
  const porcentajeDescuento = tieneDescuento 
    ? Math.round((1 - parseFloat(producto.precio_oferta) / parseFloat(producto.precio)) * 100) 
    : 0;

  // Obtener imagen
  let imagenUrl = null;
  if (producto.imagen_url) {
    imagenUrl = producto.imagen_url;
  } else if (producto.imagenes && producto.imagenes.length > 0) {
    const principal = producto.imagenes.find(i => i.es_principal);
    const img = principal || producto.imagenes[0];
    imagenUrl = typeof img === 'string' ? img : img?.url;
  }

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    agregar(producto, 1);
    setTimeout(() => setIsAdding(false), 600);
  };

  return (
    <Link 
      href={`/tienda/producto/${producto.slug || producto.id}`}
      className="group block bg-white rounded-2xl overflow-hidden border-2 border-[#E8E2D9]
                hover:border-[#7CB97A] hover:shadow-xl transition-all duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-square bg-[#F5F0E8] overflow-hidden">
        {imagenUrl && !imageError ? (
          <Image
            src={imagenUrl}
            alt={producto.nombre}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImageError(true)}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl text-[#E8E2D9]">
            🌽
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {producto.destacado && (
            <span className="px-3 py-1 text-xs font-bold rounded-full
                           bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332]
                           shadow-lg">
              ⭐ Destacado
            </span>
          )}
          {tieneDescuento && (
            <span className="px-3 py-1 text-xs font-bold rounded-full
                           bg-[#EF4444] text-white shadow-lg">
              -{porcentajeDescuento}%
            </span>
          )}
        </div>

        {/* Quick Add Button */}
        <button
          onClick={handleAddToCart}
          disabled={isAdding}
          className={`absolute bottom-3 right-3 w-12 h-12 rounded-full flex items-center justify-center
                     shadow-lg transition-all duration-300 transform
                     ${isAdding 
                       ? 'bg-[#22C55E] scale-110' 
                       : 'bg-[#1B4332] hover:bg-[#7CB97A] hover:scale-110'
                     }
                     opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0`}
        >
          {isAdding ? (
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        {producto.categoria_nombre && (
          <p className="text-xs font-medium text-[#7CB97A] uppercase tracking-wider mb-1">
            {producto.categoria_nombre}
          </p>
        )}

        {/* Name */}
        <h3 className="font-semibold text-[#2C2416] leading-tight mb-2 line-clamp-2
                      group-hover:text-[#1B4332] transition-colors">
          {producto.nombre}
        </h3>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-[#1B4332]">
            ${parseFloat(precioFinal).toFixed(2)}
          </span>
          {tieneDescuento && (
            <span className="text-sm text-[#8B7355] line-through">
              ${parseFloat(producto.precio).toFixed(2)}
            </span>
          )}
        </div>

        {/* Unit */}
        {producto.unidad && (
          <p className="text-xs text-[#8B7355] mt-1">
            por {producto.unidad}
          </p>
        )}
      </div>

      {/* Bottom accent line */}
      <div className="h-1 bg-gradient-to-r from-[#7CB97A] to-[#F4B942] 
                    transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
    </Link>
  );
}
