// ============================================
// RUTA: src/components/CartButton.jsx
// ============================================
'use client';

import { useCart } from '@/context/CartContext';

export default function CartButton() {
  const { totalItems, setAbierto } = useCart();

  return (
    <button
      onClick={() => setAbierto(true)}
      className="fixed bottom-4 right-4 bg-green-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:bg-green-700 transition-all z-30 hover:scale-105"
    >
      <span className="text-xl">🛒</span>
      {totalItems > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {totalItems > 99 ? '99+' : totalItems}
        </span>
      )}
    </button>
  );
}
