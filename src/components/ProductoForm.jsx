'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProductoForm({ productoId }) {
  const router = useRouter();
  const esEdicion = !!productoId;

  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(esEdicion);
  const [guardando, setGuardando] = useState(false);
  const [subiendoImg, setSubiendoImg] = useState(false);
  const [error, setError] = useState('');
  const [imagenes, setImagenes] = useState([]);

  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    descripcion_corta: '',
    precio: '',
    precio_oferta: '',
    costo: '',
    sku: '',
    stock: '0',
    stock_minimo: '5',
    unidad: 'pieza',
    categoria_id: '',
    destacado: false,
    tags: '',
    info_bot: '',
    campos_custom: '',
  });

  useEffect(() => {
    // Cargar categorías
    fetch('/api/categorias')
      .then(r => r.json())
      .then(d => setCategorias(d.categorias || []));

    // Si es edición, cargar producto
    if (esEdicion) {
      fetch(`/api/productos/${productoId}`)
        .then(r => r.json())
        .then(d => {
          if (d.producto) {
            const p = d.producto;
            setForm({
              nombre: p.nombre || '',
              descripcion: p.descripcion || '',
              descripcion_corta: p.descripcion_corta || '',
              precio: p.precio || '',
              precio_oferta: p.precio_oferta || '',
              costo: p.costo || '',
              sku: p.sku || '',
              stock: p.stock?.toString() || '0',
              stock_minimo: p.stock_minimo?.toString() || '5',
              unidad: p.unidad || 'pieza',
              categoria_id: p.categoria_id?.toString() || '',
              destacado: p.destacado || false,
              tags: (p.tags || []).join(', '),
              info_bot: p.info_bot ? JSON.stringify(p.info_bot, null, 2) : '',
              campos_custom: p.campos_custom ? JSON.stringify(p.campos_custom, null, 2) : '',
            });
            setImagenes(p.imagenes || []);
          }
          setCargando(false);
        });
    }
  }, [productoId, esEdicion]);

  const subirImagen = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setSubiendoImg(true);
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await res.json();

        if (res.ok) {
          setImagenes(prev => [...prev, {
            url: data.url,
            public_id: data.public_id,
            es_principal: prev.length === 0,
            orden: prev.length,
          }]);
        }
      } catch (err) {
        console.error('Error subiendo imagen:', err);
      }
    }
    setSubiendoImg(false);
    e.target.value = '';
  };

  const eliminarImagen = (index) => {
    setImagenes(prev => {
      const nuevas = prev.filter((_, i) => i !== index);
      // Si eliminamos la principal, hacer la primera la nueva principal
      if (nuevas.length > 0 && !nuevas.some(i => i.es_principal)) {
        nuevas[0].es_principal = true;
      }
      return nuevas;
    });
  };

  const hacerPrincipal = (index) => {
    setImagenes(prev => prev.map((img, i) => ({ ...img, es_principal: i === index })));
  };

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');

    try {
      let parsedInfoBot = {};
      let parsedCamposCustom = {};

      if (form.info_bot.trim()) {
        try { parsedInfoBot = JSON.parse(form.info_bot); }
        catch { setError('info_bot no es JSON válido'); setGuardando(false); return; }
      }
      if (form.campos_custom.trim()) {
        try { parsedCamposCustom = JSON.parse(form.campos_custom); }
        catch { setError('campos_custom no es JSON válido'); setGuardando(false); return; }
      }

      const body = {
        nombre: form.nombre,
        descripcion: form.descripcion || null,
        descripcion_corta: form.descripcion_corta || null,
        precio: parseFloat(form.precio),
        precio_oferta: form.precio_oferta ? parseFloat(form.precio_oferta) : null,
        costo: form.costo ? parseFloat(form.costo) : null,
        sku: form.sku || null,
        stock: parseInt(form.stock),
        stock_minimo: parseInt(form.stock_minimo),
        unidad: form.unidad,
        categoria_id: form.categoria_id ? parseInt(form.categoria_id) : null,
        destacado: form.destacado,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        info_bot: parsedInfoBot,
        campos_custom: parsedCamposCustom,
        imagenes,
      };

      const url = esEdicion ? `/api/productos/${productoId}` : '/api/productos';
      const method = esEdicion ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Error al guardar');
        return;
      }

      router.push('/admin/productos');
      router.refresh();
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <div className="text-center py-12 text-gray-500">Cargando...</div>;

  return (
    <form onSubmit={guardar} className="max-w-3xl">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Imágenes */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">Imágenes</h3>
        <div className="flex flex-wrap gap-3 mb-3">
          {imagenes.map((img, i) => (
            <div key={i} className={`relative w-28 h-28 rounded-lg overflow-hidden border-2 ${img.es_principal ? 'border-blue-500' : 'border-gray-200'}`}>
              <img src={img.url} alt="" className="w-full h-full object-cover" />
              <div className="absolute top-1 right-1 flex gap-1">
                {!img.es_principal && (
                  <button type="button" onClick={() => hacerPrincipal(i)} className="bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded" title="Hacer principal">
                    ★
                  </button>
                )}
                <button type="button" onClick={() => eliminarImagen(i)} className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded">
                  ✕
                </button>
              </div>
              {img.es_principal && (
                <span className="absolute bottom-0 left-0 right-0 bg-blue-500 text-white text-xs text-center py-0.5">
                  Principal
                </span>
              )}
            </div>
          ))}
          <label className={`w-28 h-28 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors ${subiendoImg ? 'opacity-50' : ''}`}>
            <span className="text-2xl text-gray-400">{subiendoImg ? '⏳' : '+'}</span>
            <span className="text-xs text-gray-400 mt-1">{subiendoImg ? 'Subiendo...' : 'Agregar'}</span>
            <input type="file" accept="image/*" multiple onChange={subirImagen} className="hidden" disabled={subiendoImg} />
          </label>
        </div>
      </div>

      {/* Info básica */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">Información básica</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
            <select value={form.categoria_id} onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="">Sin categoría</option>
              {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
            <input type="text" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción corta</label>
            <input type="text" value={form.descripcion_corta} onChange={(e) => setForm({ ...form, descripcion_corta: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" maxLength={300} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción completa</label>
            <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" rows={4} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags (separados por coma)</label>
            <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="elote, sin chile, vegano" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
        </div>
      </div>

      {/* Precios y stock */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">Precios e inventario</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio *</label>
            <input type="number" step="0.01" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio oferta</label>
            <input type="number" step="0.01" value={form.precio_oferta} onChange={(e) => setForm({ ...form, precio_oferta: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Costo</label>
            <input type="number" step="0.01" value={form.costo} onChange={(e) => setForm({ ...form, costo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
            <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock mínimo</label>
            <input type="number" value={form.stock_minimo} onChange={(e) => setForm({ ...form, stock_minimo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unidad</label>
            <select value={form.unidad} onChange={(e) => setForm({ ...form, unidad: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="pieza">Pieza</option>
              <option value="kg">Kilogramo</option>
              <option value="litro">Litro</option>
              <option value="paquete">Paquete</option>
              <option value="porcion">Porción</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.destacado} onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
              className="rounded border-gray-300" />
            <span className="text-sm text-gray-700">Producto destacado (aparece en home)</span>
          </label>
        </div>
      </div>

      {/* Info para el bot */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-1">Info para el bot</h3>
        <p className="text-xs text-gray-500 mb-3">JSON con datos que el bot usa para responder dudas (ingredientes, alérgenos, modo de uso, etc.)</p>
        <textarea value={form.info_bot} onChange={(e) => setForm({ ...form, info_bot: e.target.value })}
          placeholder='{"ingredientes": "...", "alergenos": ["gluten"], "modo_uso": "..."}'
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm" rows={5} />
      </div>

      {/* Campos custom */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-1">Campos personalizados</h3>
        <p className="text-xs text-gray-500 mb-3">JSON con datos específicos de este negocio (tiempo_preparacion, tallas, sabor, etc.)</p>
        <textarea value={form.campos_custom} onChange={(e) => setForm({ ...form, campos_custom: e.target.value })}
          placeholder='{"tiempo_preparacion": 15, "picante": "medio"}'
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm" rows={4} />
      </div>

      {/* Botones */}
      <div className="flex gap-3">
        <button type="button" onClick={() => router.push('/admin/productos')}
          className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
          Cancelar
        </button>
        <button type="submit" disabled={guardando}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium">
          {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </div>
    </form>
  );
}
