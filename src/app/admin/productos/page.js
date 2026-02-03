// ============================================
// RUTA: src/app/admin/productos/page.js
// ============================================
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ProductosPage() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('az');

  const cargar = async () => {
    setCargando(true);
    let url = '/api/productos?';
    if (filtroCategoria) url += `categoria_id=${filtroCategoria}&`;
    if (busqueda) url += `buscar=${encodeURIComponent(busqueda)}&`;

    const [resProd, resCat] = await Promise.all([
      fetch(url),
      fetch('/api/categorias'),
    ]);

    const dataProd = await resProd.json();
    const dataCat = await resCat.json();

    setProductos(dataProd.productos || []);
    setCategorias(dataCat.categorias || []);
    setCargando(false);
  };

  useEffect(() => { cargar(); }, [filtroCategoria]);

  const buscar = (e) => {
    e.preventDefault();
    cargar();
  };

  const eliminar = async (id, nombre) => {
    if (!confirm(`¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`)) return;
    await fetch(`/api/productos/${id}`, { method: 'DELETE' });
    cargar();
  };

  const toggleActivo = async (prod) => {
    await fetch(`/api/productos/${prod.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: !prod.activo }),
    });
    cargar();
  };

  const getImagenPrincipal = (prod) => {
    if (prod.imagen_principal) return prod.imagen_principal;
    if (!prod.imagenes || prod.imagenes.length === 0) return null;
    const principal = prod.imagenes.find(i => i.es_principal);
    const img = principal || prod.imagenes[0];
    return typeof img === 'string' ? img : img?.url;
  };

  // Ordenar productos
  const productosOrdenados = [...productos].sort((a, b) => {
    switch (orden) {
      case 'az':
        return a.nombre.localeCompare(b.nombre, 'es');
      case 'za':
        return b.nombre.localeCompare(a.nombre, 'es');
      case 'precio-asc':
        return parseFloat(a.precio) - parseFloat(b.precio);
      case 'precio-desc':
        return parseFloat(b.precio) - parseFloat(a.precio);
      case 'categoria':
        return (a.categoria_nombre || '').localeCompare(b.categoria_nombre || '', 'es');
      case 'stock':
        return (a.stock === -1 ? 999999 : a.stock) - (b.stock === -1 ? 999999 : b.stock);
      case 'inactivos':
        return (a.activo ? 1 : 0) - (b.activo ? 1 : 0);
      default:
        return 0;
    }
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Productos</h1>
        <Link
          href="/admin/productos/nuevo"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Nuevo producto
        </Link>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-6">
        <form onSubmit={buscar} className="flex gap-2 flex-1 min-w-[200px]">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, SKU..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button type="submit" className="px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">
            Buscar
          </button>
        </form>
        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        >
          <option value="">Todas las categorías</option>
          {categorias.map(c => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
        <select
          value={orden}
          onChange={(e) => setOrden(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        >
          <option value="az">A → Z</option>
          <option value="za">Z → A</option>
          <option value="precio-asc">Precio: menor a mayor</option>
          <option value="precio-desc">Precio: mayor a menor</option>
          <option value="categoria">Por categoría</option>
          <option value="stock">Por stock</option>
          <option value="inactivos">Inactivos primero</option>
        </select>
      </div>

      {/* Contador */}
      {!cargando && productos.length > 0 && (
        <p className="text-sm text-gray-500 mb-4">{productos.length} productos</p>
      )}

      {cargando ? (
        <div className="text-center py-12 text-gray-500">Cargando...</div>
      ) : productos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No hay productos todavía</p>
          <Link href="/admin/productos/nuevo" className="text-blue-600 hover:text-blue-800 font-medium">
            Agregar el primero
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {productosOrdenados.map((prod) => {
            const img = getImagenPrincipal(prod);
            return (
              <div key={prod.id} className={`bg-white rounded-xl border overflow-hidden hover:shadow-md transition-shadow ${!prod.activo ? 'border-red-200 opacity-60' : 'border-gray-200'}`}>
                {/* Imagen */}
                <div className="h-40 bg-gray-100 flex items-center justify-center">
                  {img ? (
                    <img src={img} alt={prod.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl">📦</span>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-gray-800 text-sm leading-tight">{prod.nombre}</h3>
                    <button
                      onClick={() => toggleActivo(prod)}
                      className={`text-xs px-2 py-0.5 rounded-full ml-2 shrink-0 ${
                        prod.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {prod.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  </div>

                  {prod.categoria_nombre && (
                    <p className="text-xs text-blue-600 mb-2">{prod.categoria_nombre}</p>
                  )}

                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg font-bold text-gray-800">
                      ${parseFloat(prod.precio).toFixed(2)}
                    </span>
                    {prod.precio_oferta && parseFloat(prod.precio_oferta) > 0 && (
                      <span className="text-sm text-red-500 font-medium">
                        ${parseFloat(prod.precio_oferta).toFixed(2)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Stock: {prod.stock === -1 ? '∞' : prod.stock}</span>
                    {prod.sku && <span>SKU: {prod.sku}</span>}
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                    <Link
                      href={`/admin/productos/${prod.id}`}
                      className="flex-1 text-center text-sm py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => eliminar(prod.id, prod.nombre)}
                      className="px-3 text-sm py-1.5 text-red-500 rounded-lg hover:bg-red-50"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}