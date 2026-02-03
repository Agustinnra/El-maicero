// ============================================
// RUTA: src/app/admin/productos/[id]/page.js
// ============================================
import ProductoForm from '@/components/ProductoForm';
import RecetaEditor from '@/components/RecetaEditor';

export default async function EditarProductoPage({ params }) {
  const { id } = await params;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Editar producto</h1>
      <ProductoForm productoId={id} />
      <RecetaEditor productoId={id} />
    </div>
  );
}