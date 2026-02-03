// ============================================
// RUTA: src/components/CartWrapper.jsx
// ============================================
'use client';

import { CartProvider } from '@/context/CartContext';
import CartDrawer from '@/components/CartDrawer';
import CartButton from '@/components/CartButton';

export default function CartWrapper({ children }) {
  return (
    <CartProvider>
      {children}
      <CartDrawer />
      <CartButton />
    </CartProvider>
  );
}
