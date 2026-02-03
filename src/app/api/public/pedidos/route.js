// ============================================
// RUTA: src/app/api/public/pedidos/route.js
// ============================================
import { NextResponse } from 'next/server';
import { wlQuery } from '@/lib/db';

// POST /api/public/pedidos — Crear pedido desde checkout público
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      cliente_nombre,
      cliente_telefono,
      cliente_direccion,
      notas,
      metodo_entrega,
      metodo_pago,
      items,
    } = body;

    // Validaciones
    if (!cliente_nombre || !cliente_telefono) {
      return NextResponse.json({ error: 'Nombre y teléfono son requeridos' }, { status: 400 });
    }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'El carrito está vacío' }, { status: 400 });
    }

    if (metodo_entrega === 'domicilio' && !cliente_direccion) {
      return NextResponse.json({ error: 'Dirección requerida para entrega a domicilio' }, { status: 400 });
    }

    // Calcular total
    const subtotal = items.reduce((sum, item) => sum + (item.precio_unitario * item.cantidad), 0);
    const total = subtotal; // Por ahora sin costo de envío

    // Generar número de pedido: EM-YYYYMMDD-XXXX
    const hoy = new Date();
    const fecha = hoy.toISOString().slice(0, 10).replace(/-/g, '');
    const { rows: countRows } = await wlQuery(
      `SELECT COUNT(*) as total FROM pedidos WHERE negocio_id = 1 AND DATE(created_at) = CURRENT_DATE`
    );
    const consecutivo = (parseInt(countRows[0].total) + 1).toString().padStart(4, '0');
    const numero_pedido = `EM-${fecha}-${consecutivo}`;

    // Insertar pedido
    const { rows: pedidoRows } = await wlQuery(
      `INSERT INTO pedidos (negocio_id, numero_pedido, cliente_nombre, cliente_telefono, cliente_direccion, metodo_entrega, subtotal, total, notas, metodo_pago)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [1, numero_pedido, cliente_nombre, cliente_telefono, cliente_direccion || null, metodo_entrega || 'domicilio', subtotal, total, notas || null, metodo_pago || 'efectivo']
    );

    const pedido = pedidoRows[0];

    // Insertar items
    for (const item of items) {
      await wlQuery(
        `INSERT INTO pedido_items (pedido_id, producto_id, nombre_producto, precio_unitario, cantidad, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [pedido.id, item.producto_id, item.nombre_producto, item.precio_unitario, item.cantidad, item.precio_unitario * item.cantidad]
      );
    }

    return NextResponse.json({ pedido }, { status: 201 });
  } catch (error) {
    console.error('Error al crear pedido:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
