// ============================================
// RUTA: src/components/CartDrawer.jsx
// ============================================
'use client';

import { useCart } from '@/context/CartContext';
import Link from 'next/link';

export default function CartDrawer() {
  const { items, totalItems, totalPrecio, abierto, setAbierto, quitar, actualizarCantidad } = useCart();

  if (!abierto) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
        onClick={() => setAbierto(false)}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">
            🛒 Carrito ({totalItems})
          </h2>
          <button
            onClick={() => setAbierto(false)}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-xl"
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">🛒</p>
              <p className="text-gray-500">Tu carrito está vacío</p>
              <button
                onClick={() => setAbierto(false)}
                className="text-green-600 text-sm mt-2 hover:underline"
              >
                Seguir comprando
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.producto_id} className="flex gap-3 bg-gray-50 rounded-xl p-3">
                  {/* Imagen */}
                  <div className="w-16 h-16 rounded-lg bg-stone-100 overflow-hidden shrink-0">
                    {item.imagen ? (
                      <img src={item.imagen} alt={item.nombre} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🌿</div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-800 leading-tight truncate">
                      {item.nombre}
                    </h3>
                    <p className="text-sm font-bold text-green-700 mt-0.5">
                      ${item.precio.toFixed(0)}
                    </p>

                    {/* Controles cantidad */}
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => actualizarCantidad(item.producto_id, item.cantidad - 1)}
                        className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 text-sm"
                      >
                        −
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.cantidad}</span>
                      <button
                        onClick={() => actualizarCantidad(item.producto_id, item.cantidad + 1)}
                        className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 text-sm"
                      >
                        +
                      </button>
                      <button
                        onClick={() => quitar(item.producto_id)}
                        className="ml-auto text-xs text-red-400 hover:text-red-600"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-800">
                      ${(item.precio * item.cantidad).toFixed(0)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer con total y botón checkout */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-xl font-bold text-gray-800">${totalPrecio.toFixed(0)}</span>
            </div>
            <Link
              href="/tienda/checkout"
              onClick={() => setAbierto(false)}
              className="block w-full text-center bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors"
            >
              Finalizar pedido →
            </Link>
            <button
              onClick={() => setAbierto(false)}
              className="block w-full text-center text-sm text-gray-500 hover:text-gray-700 py-1"
            >
              Seguir comprando
            </button>
          </div>
        )}
      </div>
    </>
  );
}
