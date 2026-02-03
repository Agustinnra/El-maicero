// ============================================
// SCRIPT: subir-imagenes-masivo.js
// Corre desde tu proyecto: node subir-imagenes-masivo.js
// ============================================
const { Pool } = require('pg');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// === CONFIGURACIÓN ===
const CARPETA_IMAGENES = path.join(require('os').homedir(), 'Desktop', 'imagenes-maicero');
const NEGOCIO_ID = 1;

// Cloudinary
cloudinary.config({
  cloud_name: 'djaecf31x',
  api_key: '552215724747463',
  api_secret: 'jPpO0IqJ-lzLqWLbFEaMbtFgWic',
});

// Base de datos
const pool = new Pool({
  host: 'dpg-cvkfd28gjchc73cbi4dg-a.singapore-postgres.render.com',
  user: 'admin',
  database: 'turicanje',
  password: process.env.DB_PASSWORD || 'admin', // ajusta si es diferente
  port: 5432,
  ssl: { rejectUnauthorized: false },
});

// Normalizar texto para comparar (quitar acentos, minúsculas, trim)
function normalizar(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quitar acentos
    .toLowerCase()
    .replace(/\s+/g, ' ')           // espacios múltiples → uno
    .trim();
}

async function main() {
  console.log('\n🖼️  SUBIDA MASIVA DE IMÁGENES - El Maicero\n');

  // 1. Leer archivos de la carpeta
  const extensiones = ['.jpg', '.jpeg', '.png', '.webp'];
  const archivos = fs.readdirSync(CARPETA_IMAGENES).filter(f => {
    const ext = path.extname(f).toLowerCase();
    return extensiones.includes(ext);
  });

  console.log(`📂 ${archivos.length} imágenes encontradas en ${CARPETA_IMAGENES}\n`);

  if (archivos.length === 0) {
    console.log('❌ No se encontraron imágenes. Verifica la carpeta.');
    process.exit(1);
  }

  // 2. Obtener productos de la BD
  const { rows: productos } = await pool.query(
    `SELECT p.id, p.nombre,
       (SELECT COUNT(*) FROM whitelabel.producto_imagenes pi WHERE pi.producto_id = p.id) as total_imgs
     FROM whitelabel.productos p
     WHERE p.negocio_id = $1
     ORDER BY p.nombre`,
    [NEGOCIO_ID]
  );

  console.log(`📦 ${productos.length} productos en la BD\n`);

  // 3. Crear mapa de productos normalizados
  const mapaProductos = {};
  for (const prod of productos) {
    mapaProductos[normalizar(prod.nombre)] = prod;
  }

  // 4. Matchear archivos con productos
  const matches = [];
  const sinMatch = [];
  const yaConImagen = [];

  for (const archivo of archivos) {
    const ext = path.extname(archivo);
    const nombreArchivo = path.basename(archivo, ext).trim();
    const nombreNorm = normalizar(nombreArchivo);

    // Buscar match exacto normalizado
    let producto = mapaProductos[nombreNorm];

    // Si no hay match exacto, buscar parcial (el nombre del archivo está contenido en el producto o viceversa)
    if (!producto) {
      for (const [key, prod] of Object.entries(mapaProductos)) {
        if (key.includes(nombreNorm) || nombreNorm.includes(key)) {
          producto = prod;
          break;
        }
      }
    }

    if (!producto) {
      sinMatch.push(archivo);
    } else if (parseInt(producto.total_imgs) > 0) {
      yaConImagen.push({ archivo, producto: producto.nombre, id: producto.id });
    } else {
      matches.push({ archivo, producto: producto.nombre, id: producto.id });
    }
  }

  console.log('✅ Matches encontrados:', matches.length);
  console.log('🔄 Ya tienen imagen (se reemplazará):', yaConImagen.length);
  console.log('❌ Sin match:', sinMatch.length);

  if (sinMatch.length > 0) {
    console.log('\n📋 Archivos sin producto correspondiente:');
    sinMatch.forEach(f => console.log(`   - ${f}`));
  }

  if (yaConImagen.length > 0) {
    console.log('\n📋 Productos que ya tienen imagen (se omiten):');
    yaConImagen.forEach(m => console.log(`   - ${m.archivo} → ${m.producto} (id: ${m.id})`));
  }

  // Combinar: subir los sin imagen + los que ya tienen (descomenta la línea si quieres reemplazar)
  const aSubir = [...matches]; 
  // Si quieres TAMBIÉN reemplazar los que ya tienen imagen, descomenta:
  // const aSubir = [...matches, ...yaConImagen];

  if (aSubir.length === 0) {
    console.log('\n⚠️  No hay imágenes nuevas que subir.');
    await pool.end();
    return;
  }

  console.log(`\n🚀 Subiendo ${aSubir.length} imágenes...\n`);

  let exitosas = 0;
  let fallidas = 0;

  for (let i = 0; i < aSubir.length; i++) {
    const { archivo, producto, id } = aSubir[i];
    const rutaCompleta = path.join(CARPETA_IMAGENES, archivo);
    const progreso = `[${i + 1}/${aSubir.length}]`;

    try {
      // Subir a Cloudinary
      const resultado = await cloudinary.uploader.upload(rutaCompleta, {
        folder: 'whitelabel/productos',
        public_id: `prod_${id}_${Date.now()}`,
        transformation: [
          { width: 800, height: 800, crop: 'limit', quality: 'auto', format: 'webp' }
        ],
      });

      // Insertar en BD
      await pool.query(
        `INSERT INTO whitelabel.producto_imagenes (producto_id, url, public_id, es_principal, orden)
         VALUES ($1, $2, $3, true, 0)`,
        [id, resultado.secure_url, resultado.public_id]
      );

      console.log(`${progreso} ✅ ${producto} → ${resultado.secure_url}`);
      exitosas++;
    } catch (err) {
      console.log(`${progreso} ❌ ${producto} → Error: ${err.message}`);
      fallidas++;
    }
  }

  console.log(`\n========================================`);
  console.log(`✅ Exitosas: ${exitosas}`);
  console.log(`❌ Fallidas: ${fallidas}`);
  console.log(`========================================\n`);

  await pool.end();
  console.log('🏁 Listo. Refresca tu tienda para ver las imágenes.');
}

main().catch(err => {
  console.error('Error fatal:', err);
  pool.end();
  process.exit(1);
});
