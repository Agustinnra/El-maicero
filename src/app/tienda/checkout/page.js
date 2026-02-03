// ============================================
// RUTA: src/app/tienda/checkout/page.js
// ============================================
'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import TiendaHeader from '@/components/TiendaHeader';

// Número de WhatsApp de El Maicero (ajusta este número)
const WHATSAPP_NUMERO = '5215512345678';

export default function CheckoutPage() {
  const { items, totalItems, totalPrecio, vaciar, quitar, actualizarCantidad } = useCart();
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [form, setForm] = useState({
    nombre: '',
    telefono: '',
    direccion: '',
    notas: '',
    metodo_entrega: 'domicilio',
    metodo_pago: 'efectivo',
  });

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const generarMensajeWhatsApp = (numeroPedido) => {
    let msg = `🛒 *NUEVO PEDIDO #${numeroPedido} - El Maicero*\n\n`;
    msg += `👤 *${form.nombre}*\n`;
    msg += `📱 ${form.telefono}\n`;
    if (form.metodo_entrega === 'domicilio' && form.direccion) {
      msg += `📍 ${form.direccion}\n`;
    }
    msg += `🚚 ${form.metodo_entrega === 'domicilio' ? 'Entrega a domicilio' : 'Paso a recoger'}\n`;
    msg += `💳 Pago: ${form.metodo_pago === 'efectivo' ? 'Efectivo' : form.metodo_pago === 'transferencia' ? 'Transferencia' : 'Tarjeta'}\n`;
    msg += `\n📋 *Productos:*\n`;

    items.forEach(item => {
      msg += `• ${item.cantidad}x ${item.nombre} — $${(item.precio * item.cantidad).toFixed(0)}\n`;
    });

    msg += `\n💰 *Total: $${totalPrecio.toFixed(0)}*\n`;

    if (form.notas) {
      msg += `\n📝 *Notas:* ${form.notas}\n`;
    }

    return msg;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (items.length === 0) return alert('Tu carrito está vacío');
    if (!form.nombre.trim()) return alert('Ingresa tu nombre');
    if (!form.telefono.trim()) return alert('Ingresa tu teléfono');
    if (form.metodo_entrega === 'domicilio' && !form.direccion.trim()) return alert('Ingresa tu dirección de entrega');

    setEnviando(true);

    try {
      // Guardar pedido en BD
      const res = await fetch('/api/public/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente_nombre: form.nombre.trim(),
          cliente_telefono: form.telefono.trim(),
          cliente_direccion: form.direccion.trim(),
          notas: form.notas.trim(),
          metodo_entrega: form.metodo_entrega,
          metodo_pago: form.metodo_pago,
          items: items.map(i => ({
            producto_id: i.producto_id,
            nombre_producto: i.nombre,
            precio_unitario: i.precio,
            cantidad: i.cantidad,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Error al enviar pedido');
        setEnviando(false);
        return;
      }

      const numeroPedido = data.pedido?.numero_pedido || 'N/A';

      // Generar mensaje WhatsApp
      const mensaje = generarMensajeWhatsApp(numeroPedido);
      const urlWhatsApp = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;

      // Abrir WhatsApp
      window.open(urlWhatsApp, '_blank');

      // Limpiar carrito
      vaciar();
      setEnviado(true);
    } catch (err) {
      console.error('Error:', err);
      alert('Error al procesar el pedido. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  // Pantalla de éxito
  if (enviado) {
    return (
      <>
        <TiendaHeader categorias={[]} />
        <main className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">¡Pedido enviado!</h1>
          <p className="text-gray-500 mb-6">
            Tu pedido fue registrado. Completa el envío en WhatsApp para que te confirmen disponibilidad y tiempo de entrega.
          </p>
          <Link
            href="/tienda"
            className="inline-block bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors"
          >
            Volver a la tienda
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <TiendaHeader categorias={[]} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6">
          <Link href="/tienda" className="hover:text-green-700">Tienda</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-800 font-medium">Checkout</span>
        </nav>

        <h1 className="text-2xl font-bold text-gray-800 mb-8">Finalizar pedido</h1>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🛒</p>
            <p className="text-gray-500 mb-4">Tu carrito está vacío</p>
            <Link href="/tienda" className="text-green-600 hover:underline">
              ← Ir a la tienda
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Columna izquierda: Formulario */}
              <div className="lg:col-span-2 space-y-6">

                {/* Datos de contacto */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-4">📋 Datos de contacto</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                      <input
                        type="text"
                        name="nombre"
                        value={form.nombre}
                        onChange={handleChange}
                        placeholder="Tu nombre completo"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono *</label>
                      <input
                        type="tel"
                        name="telefono"
                        value={form.telefono}
                        onChange={handleChange}
                        placeholder="55 1234 5678"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Método de entrega */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-4">🚚 Entrega</h2>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, metodo_entrega: 'domicilio' }))}
                      className={`p-4 rounded-xl border-2 text-center transition-all ${
                        form.metodo_entrega === 'domicilio'
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl block mb-1">🏠</span>
                      <span className="text-sm font-medium">A domicilio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, metodo_entrega: 'recoger' }))}
                      className={`p-4 rounded-xl border-2 text-center transition-all ${
                        form.metodo_entrega === 'recoger'
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl block mb-1">🏪</span>
                      <span className="text-sm font-medium">Paso a recoger</span>
                    </button>
                  </div>

                  {form.metodo_entrega === 'domicilio' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Dirección de entrega *</label>
                      <textarea
                        name="direccion"
                        value={form.direccion}
                        onChange={handleChange}
                        placeholder="Calle, número, colonia, referencias..."
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                        required
                      />
                    </div>
                  )}
                </div>

                {/* Método de pago */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-4">💳 Forma de pago</h2>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'efectivo', icon: '💵', label: 'Efectivo' },
                      { value: 'transferencia', icon: '🏦', label: 'Transferencia' },
                      { value: 'tarjeta', icon: '💳', label: 'Tarjeta' },
                    ].map(m => (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setForm(prev => ({ ...prev, metodo_pago: m.value }))}
                        className={`p-3 rounded-xl border-2 text-center transition-all ${
                          form.metodo_pago === m.value
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <span className="text-xl block mb-1">{m.icon}</span>
                        <span className="text-xs font-medium">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notas */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                  <h2 className="text-lg font-bold text-gray-800 mb-4">📝 Notas del pedido</h2>
                  <textarea
                    name="notas"
                    value={form.notas}
                    onChange={handleChange}
                    placeholder="Instrucciones especiales, alergias, horario preferido..."
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>

              {/* Columna derecha: Resumen */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl p-6 border border-gray-100 sticky top-4">
                  <h2 className="text-lg font-bold text-gray-800 mb-4">Resumen ({totalItems} productos)</h2>

                  <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
                    {items.map(item => (
                      <div key={item.producto_id} className="flex gap-3 items-center">
                        <div className="w-12 h-12 rounded-lg bg-stone-100 overflow-hidden shrink-0">
                          {item.imagen ? (
                            <img src={item.imagen} alt={item.nombre} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg">🌿</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 truncate">{item.nombre}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              type="button"
                              onClick={() => actualizarCantidad(item.producto_id, item.cantidad - 1)}
                              className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-xs hover:bg-gray-100"
                            >−</button>
                            <span className="text-xs font-medium">{item.cantidad}</span>
                            <button
                              type="button"
                              onClick={() => actualizarCantidad(item.producto_id, item.cantidad + 1)}
                              className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-xs hover:bg-gray-100"
                            >+</button>
                          </div>
                        </div>
                        <p className="text-sm font-bold text-gray-800 shrink-0">
                          ${(item.precio * item.cantidad).toFixed(0)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-100 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="font-medium">${totalPrecio.toFixed(0)}</span>
                    </div>
                    {form.metodo_entrega === 'domicilio' && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Envío</span>
                        <span className="text-green-600 font-medium">Por confirmar</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-100">
                      <span>Total</span>
                      <span className="text-green-700">${totalPrecio.toFixed(0)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={enviando}
                    className="w-full mt-4 bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {enviando ? (
                      'Procesando...'
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492l4.632-1.467A11.932 11.932 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75c-2.171 0-4.178-.683-5.827-1.845l-.418-.248-2.746.87.913-2.659-.273-.433A9.708 9.708 0 012.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75z"/></svg>
                        Enviar pedido por WhatsApp
                      </>
                    )}
                  </button>

                  <p className="text-xs text-gray-400 text-center mt-2">
                    Se abrirá WhatsApp con tu pedido
                  </p>
                </div>
              </div>
            </div>
          </form>
        )}
      </main>
    </>
  );
}
