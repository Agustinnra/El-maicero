// ============================================
// RUTA: src/components/RecetaEditor.jsx
// ============================================
'use client';

import { useState, useEffect } from 'react';

const UNIDADES_PORCION = ['porción', 'litro', 'ml', 'kg', 'g', 'pieza', 'docena', 'paquete'];
const UNIDADES_INGREDIENTE = ['pieza', 'g', 'kg', 'ml', 'l', 'cucharada', 'cucharadita', 'taza', 'pizca', 'al gusto'];

export default function RecetaEditor({ productoId }) {
  const [receta, setReceta] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [abierto, setAbierto] = useState(false);
  const [cantidadPedido, setCantidadPedido] = useState('');

  const [form, setForm] = useState({
    nombre: '',
    instrucciones: '',
    tiempo_preparacion_min: '',
    porciones: '1',
    porcion_base_cantidad: '1',
    porcion_base_unidad: 'porción',
    notas_cocina: '',
    ingredientes: [{ nombre: '', cantidad: '', unidad: 'pieza' }],
    pasos: [{ orden: 1, descripcion: '', tiempo_min: '' }],
  });

  useEffect(() => {
    if (!productoId) { setCargando(false); return; }
    fetch(`/api/recetas?producto_id=${productoId}`)
      .then(r => r.json())
      .then(data => {
        if (data.recetas && data.recetas.length > 0) {
          const r = data.recetas[0];
          setReceta(r);
          setForm({
            nombre: r.nombre || '',
            instrucciones: r.instrucciones || '',
            tiempo_preparacion_min: r.tiempo_preparacion_min?.toString() || '',
            porciones: r.porciones?.toString() || '1',
            porcion_base_cantidad: r.porcion_base_cantidad?.toString() || '1',
            porcion_base_unidad: r.porcion_base_unidad || 'porción',
            notas_cocina: r.notas_cocina || '',
            ingredientes: (r.ingredientes && r.ingredientes.length > 0)
              ? r.ingredientes
              : [{ nombre: '', cantidad: '', unidad: 'pieza' }],
            pasos: (r.pasos && r.pasos.length > 0)
              ? r.pasos
              : [{ orden: 1, descripcion: '', tiempo_min: '' }],
          });
          setAbierto(true);
        }
        setCargando(false);
      });
  }, [productoId]);

  // --- Ingredientes ---
  const agregarIngrediente = () => {
    setForm(prev => ({ ...prev, ingredientes: [...prev.ingredientes, { nombre: '', cantidad: '', unidad: 'pieza' }] }));
  };
  const editarIngrediente = (index, campo, valor) => {
    setForm(prev => ({ ...prev, ingredientes: prev.ingredientes.map((ing, i) => i === index ? { ...ing, [campo]: valor } : ing) }));
  };
  const eliminarIngrediente = (index) => {
    if (form.ingredientes.length <= 1) return;
    setForm(prev => ({ ...prev, ingredientes: prev.ingredientes.filter((_, i) => i !== index) }));
  };

  // --- Pasos ---
  const agregarPaso = () => {
    setForm(prev => ({ ...prev, pasos: [...prev.pasos, { orden: prev.pasos.length + 1, descripcion: '', tiempo_min: '' }] }));
  };
  const editarPaso = (index, campo, valor) => {
    setForm(prev => ({ ...prev, pasos: prev.pasos.map((paso, i) => i === index ? { ...paso, [campo]: valor } : paso) }));
  };
  const eliminarPaso = (index) => {
    if (form.pasos.length <= 1) return;
    setForm(prev => ({ ...prev, pasos: prev.pasos.filter((_, i) => i !== index).map((p, i) => ({ ...p, orden: i + 1 })) }));
  };

  // --- Calculadora ---
  const calcularMultiplicador = () => {
    const base = parseFloat(form.porcion_base_cantidad);
    const pedido = parseFloat(cantidadPedido);
    if (!base || !pedido || base === 0) return null;
    return pedido / base;
  };
  const formatearCantidad = (cantidad, multiplicador) => {
    const result = parseFloat(cantidad) * multiplicador;
    if (isNaN(result)) return '—';
    if (result === Math.floor(result)) return result.toString();
    return result.toFixed(2).replace(/\.?0+$/, '');
  };

  // --- Guardar ---
  const guardar = async () => {
    setGuardando(true);
    setMensaje('');
    const body = {
      producto_id: productoId,
      nombre: form.nombre || null,
      instrucciones: form.instrucciones || null,
      tiempo_preparacion_min: form.tiempo_preparacion_min ? parseInt(form.tiempo_preparacion_min) : null,
      porciones: parseInt(form.porciones) || 1,
      porcion_base_cantidad: parseFloat(form.porcion_base_cantidad) || 1,
      porcion_base_unidad: form.porcion_base_unidad || 'porción',
      notas_cocina: form.notas_cocina || null,
      ingredientes: form.ingredientes.filter(i => i.nombre.trim()),
      pasos: form.pasos.filter(p => p.descripcion.trim()).map((p, i) => ({ ...p, orden: i + 1, tiempo_min: p.tiempo_min ? parseInt(p.tiempo_min) : null })),
    };
    try {
      const url = receta ? `/api/recetas/${receta.id}` : '/api/recetas';
      const method = receta ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) {
        setMensaje('❌ ' + (data.error || 'Error al guardar'));
      } else {
        setReceta(data.receta);
        setMensaje('✅ Receta guardada');
        setTimeout(() => setMensaje(''), 3000);
      }
    } catch {
      setMensaje('❌ Error de conexión');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    if (!receta) return;
    if (!confirm('¿Eliminar esta receta?')) return;
    await fetch(`/api/recetas/${receta.id}`, { method: 'DELETE' });
    setReceta(null);
    setForm({ nombre: '', instrucciones: '', tiempo_preparacion_min: '', porciones: '1', porcion_base_cantidad: '1', porcion_base_unidad: 'porción', notas_cocina: '', ingredientes: [{ nombre: '', cantidad: '', unidad: 'pieza' }], pasos: [{ orden: 1, descripcion: '', tiempo_min: '' }] });
    setAbierto(false);
    setMensaje('✅ Receta eliminada');
    setTimeout(() => setMensaje(''), 3000);
  };

  if (cargando) return null;
  if (!productoId) return null;

  const multiplicador = calcularMultiplicador();

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-700 flex items-center gap-2">🍳 Receta de cocina</h3>
        <button type="button" onClick={() => setAbierto(!abierto)} className="text-sm text-blue-600 hover:text-blue-800">
          {abierto ? 'Ocultar' : (receta ? 'Editar receta' : '+ Agregar receta')}
        </button>
      </div>

      {!abierto && receta && (
        <p className="text-sm text-gray-500">
          ✅ Tiene receta — {receta.ingredientes?.length || 0} ingredientes, {receta.pasos?.length || 0} pasos
          {receta.tiempo_preparacion_min && ` — ${receta.tiempo_preparacion_min} min`}
          {receta.porcion_base_cantidad && ` — Base: ${receta.porcion_base_cantidad} ${receta.porcion_base_unidad}`}
        </p>
      )}

      {abierto && (
        <div className="space-y-5 mt-3">
          {mensaje && (
            <div className={`text-sm px-3 py-2 rounded-lg ${mensaje.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{mensaje}</div>
          )}

          {/* INFO GENERAL */}
          <div>
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3 border-b pb-1">📋 Información general</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nombre receta</label>
                <input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: Tinga de pollo"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Tiempo total (min)</label>
                <input type="number" value={form.tiempo_preparacion_min} onChange={(e) => setForm({ ...form, tiempo_preparacion_min: e.target.value })} placeholder="30"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
            </div>
          </div>

          {/* PORCIÓN BASE */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-1">📏 Porción base (para escalar)</h4>
            <p className="text-xs text-blue-600 mb-3">Define para cuánto rinde esta receta. El sistema calculará automáticamente si piden más.</p>
            <div className="flex gap-3 items-end flex-wrap">
              <div>
                <label className="block text-xs font-medium text-blue-700 mb-1">Esta receta rinde para</label>
                <input type="number" step="0.01" value={form.porcion_base_cantidad} onChange={(e) => setForm({ ...form, porcion_base_cantidad: e.target.value })} placeholder="0.25"
                  className="w-28 px-3 py-2 border border-blue-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <select value={form.porcion_base_unidad} onChange={(e) => setForm({ ...form, porcion_base_unidad: e.target.value })}
                  className="px-3 py-2 border border-blue-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500">
                  {UNIDADES_PORCION.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div className="text-xs text-blue-600 pb-2">Ej: 0.25 litro = receta para ¼ de litro</div>
            </div>
          </div>

          {/* INGREDIENTES */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide border-b pb-1 flex-1">🥕 Ingredientes</h4>
              <button type="button" onClick={agregarIngrediente} className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full hover:bg-green-200 ml-3">+ Agregar</button>
            </div>
            <p className="text-xs text-gray-500 mb-2">Cantidades para <strong>{form.porcion_base_cantidad} {form.porcion_base_unidad}</strong></p>
            <div className="space-y-2">
              {form.ingredientes.map((ing, i) => (
                <div key={i} className="flex gap-2 items-center bg-gray-50 p-2 rounded-lg">
                  <span className="text-xs text-gray-400 w-5 text-center">{i + 1}</span>
                  <input type="text" value={ing.nombre} onChange={(e) => editarIngrediente(i, 'nombre', e.target.value)} placeholder="Ingrediente"
                    className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm" />
                  <input type="number" step="0.01" value={ing.cantidad} onChange={(e) => editarIngrediente(i, 'cantidad', e.target.value)} placeholder="Cant."
                    className="w-20 px-3 py-1.5 border border-gray-300 rounded-lg text-sm" />
                  <select value={ing.unidad} onChange={(e) => editarIngrediente(i, 'unidad', e.target.value)}
                    className="w-28 px-2 py-1.5 border border-gray-300 rounded-lg text-sm">
                    {UNIDADES_INGREDIENTE.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                  {form.ingredientes.length > 1 && (
                    <button type="button" onClick={() => eliminarIngrediente(i)} className="text-red-400 hover:text-red-600 text-sm px-1">✕</button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* PREPARACIÓN */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide border-b pb-1 flex-1">👨‍🍳 Preparación</h4>
              <button type="button" onClick={agregarPaso} className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full hover:bg-green-200 ml-3">+ Agregar paso</button>
            </div>
            <div className="space-y-2">
              {form.pasos.map((paso, i) => (
                <div key={i} className="flex gap-2 items-start bg-gray-50 p-2 rounded-lg">
                  <span className="bg-blue-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center mt-1.5 shrink-0">{i + 1}</span>
                  <textarea value={paso.descripcion} onChange={(e) => editarPaso(i, 'descripcion', e.target.value)} placeholder={`Paso ${i + 1}: Describe qué hacer...`}
                    className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm resize-none" rows={2} />
                  <div className="flex flex-col gap-1">
                    <input type="number" value={paso.tiempo_min} onChange={(e) => editarPaso(i, 'tiempo_min', e.target.value)} placeholder="min"
                      className="w-16 px-2 py-1.5 border border-gray-300 rounded-lg text-sm" />
                    {form.pasos.length > 1 && (
                      <button type="button" onClick={() => eliminarPaso(i)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* NOTAS COCINA */}
          <div>
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-2 border-b pb-1">📝 Notas para cocina</h4>
            <textarea value={form.notas_cocina} onChange={(e) => setForm({ ...form, notas_cocina: e.target.value })}
              placeholder="Ej: Si pide sin chile, omitir paso 2. Si pide extra queso, duplicar cantidad."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows={2} />
          </div>

          {/* CALCULADORA */}
          {form.ingredientes.some(i => i.nombre.trim() && i.cantidad) && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h4 className="text-sm font-bold text-amber-800 uppercase tracking-wide mb-2">🧮 Calculadora — ¿Cuánto van a preparar?</h4>
              <div className="flex gap-3 items-center mb-3 flex-wrap">
                <span className="text-sm text-amber-700">Si piden</span>
                <input type="number" step="0.01" value={cantidadPedido} onChange={(e) => setCantidadPedido(e.target.value)}
                  placeholder={form.porcion_base_cantidad}
                  className="w-24 px-3 py-2 border border-amber-300 rounded-lg text-sm font-bold focus:ring-2 focus:ring-amber-500" />
                <span className="text-sm text-amber-700">{form.porcion_base_unidad}</span>
                {multiplicador && (
                  <span className="bg-amber-200 text-amber-800 text-xs font-bold px-2 py-1 rounded-full">
                    ×{multiplicador % 1 === 0 ? multiplicador : multiplicador.toFixed(2)}
                  </span>
                )}
              </div>

              {multiplicador && (
                <div className="bg-white rounded-lg border border-amber-200 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-amber-100">
                        <th className="text-left px-3 py-2 text-amber-800">Ingrediente</th>
                        <th className="text-center px-3 py-2 text-amber-600 text-xs">Base ({form.porcion_base_cantidad} {form.porcion_base_unidad})</th>
                        <th className="text-center px-3 py-2 text-amber-800 font-bold">Para {cantidadPedido} {form.porcion_base_unidad}</th>
                        <th className="text-center px-3 py-2 text-amber-800">Unidad</th>
                      </tr>
                    </thead>
                    <tbody>
                      {form.ingredientes.filter(i => i.nombre.trim() && i.cantidad).map((ing, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-amber-50'}>
                          <td className="px-3 py-1.5 font-medium">{ing.nombre}</td>
                          <td className="px-3 py-1.5 text-center text-gray-500">{ing.cantidad}</td>
                          <td className="px-3 py-1.5 text-center font-bold text-amber-800 text-base">{formatearCantidad(ing.cantidad, multiplicador)}</td>
                          <td className="px-3 py-1.5 text-center text-gray-600">{ing.unidad}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* BOTONES */}
          <div className="flex gap-2 pt-2 border-t">
            <button type="button" onClick={guardar} disabled={guardando}
              className="px-5 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50">
              {guardando ? 'Guardando...' : receta ? '💾 Actualizar receta' : '💾 Guardar receta'}
            </button>
            {receta && (
              <button type="button" onClick={eliminar} className="px-4 py-2 text-red-500 rounded-lg text-sm hover:bg-red-50">🗑 Eliminar receta</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}