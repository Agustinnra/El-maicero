// ============================================
// RUTA: src/app/tienda/layout.js
// ============================================
import '@/app/globals.css';
import CartWrapper from '@/components/CartWrapper';

export const metadata = {
  title: 'El Maicero — Productos naturales y saludables',
  description: 'Tortillas de nopal, productos keto, comidas preparadas, jugos naturales y más.',
};

export default function TiendaLayout({ children }) {
  return (
    <CartWrapper>
      <div className="min-h-screen bg-stone-50">
        {children}
      </div>
    </CartWrapper>
  );
}
