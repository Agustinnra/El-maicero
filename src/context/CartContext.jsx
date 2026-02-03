// ============================================
// RUTA: src/context/CartContext.jsx
// ============================================
'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [abierto, setAbierto] = useState(false);

  // Cargar carrito de localStorage al inicio
  useEffect(() => {
    try {
      const guardado = localStorage.getItem('carrito-maicero');
      if (guardado) {
        setItems(JSON.parse(guardado));
      }
    } catch (e) {
      console.error('Error al cargar carrito:', e);
    }
  }, []);

  // Guardar en localStorage cuando cambie
  useEffect(() => {
    try {
      localStorage.setItem('carrito-maicero', JSON.stringify(items));
    } catch (e) {
      console.error('Error al guardar carrito:', e);
    }
  }, [items]);

  const agregar = useCallback((producto, cantidad = 1) => {
    setItems(prev => {
      const existe = prev.find(i => i.producto_id === producto.id);
      if (existe) {
        return prev.map(i =>
          i.producto_id === producto.id
            ? { ...i, cantidad: i.cantidad + cantidad }
            : i
        );
      }

      // Extraer imagen
      let imagen = null;
      if (producto.imagenes && producto.imagenes.length > 0) {
        const principal = producto.imagenes.find(i => i.es_principal);
        const img = principal || producto.imagenes[0];
        imagen = typeof img === 'string' ? img : img?.url;
      }

      return [...prev, {
        producto_id: producto.id,
        nombre: producto.nombre,
        precio: parseFloat(producto.precio_oferta && parseFloat(producto.precio_oferta) > 0 && parseFloat(producto.precio_oferta) < parseFloat(producto.precio)
          ? producto.precio_oferta
          : producto.precio),
        imagen,
        slug: producto.slug,
        cantidad,
      }];
    });
    setAbierto(true); // Abrir drawer al agregar
  }, []);

  const quitar = useCallback((producto_id) => {
    setItems(prev => prev.filter(i => i.producto_id !== producto_id));
  }, []);

  const actualizarCantidad = useCallback((producto_id, cantidad) => {
    if (cantidad <= 0) {
      setItems(prev => prev.filter(i => i.producto_id !== producto_id));
      return;
    }
    setItems(prev =>
      prev.map(i =>
        i.producto_id === producto_id ? { ...i, cantidad } : i
      )
    );
  }, []);

  const vaciar = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((sum, i) => sum + i.cantidad, 0);
  const totalPrecio = items.reduce((sum, i) => sum + (i.precio * i.cantidad), 0);

  return (
    <CartContext.Provider value={{
      items,
      totalItems,
      totalPrecio,
      abierto,
      setAbierto,
      agregar,
      quitar,
      actualizarCantidad,
      vaciar,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }
  return context;
}
