const fs = require('fs');
const path = require('path');

// Rutas de archivos
const qwenPath = path.join(__dirname, 'Qwen_json_20251106_cx9itf0h2.json');
const escuelasPath = path.join(__dirname, '..', 'data', 'escuelas.json');

console.log('Leyendo archivo Qwen...');

// Leer el archivo Qwen con UTF-8
const qwenData = JSON.parse(fs.readFileSync(qwenPath, 'utf8'));
const escuelasQwen = qwenData.escuelas;

console.log(`Encontradas ${escuelasQwen.length} escuelas en el archivo Qwen`);

// Convertir cada escuela al formato completo
const escuelasCompletas = escuelasQwen.map((escuela, index) => {
  const id = `esc_${String(index + 1).padStart(3, '0')}`;

  return {
    id: id,
    numero: escuela.numero || '',
    nombre: escuela.nombre || '',
    telefono: escuela.telefono || '',
    email: escuela.email || '',
    turnos: escuela.turnos || '',
    localidad: escuela.localidad || '',
    carreras: escuela.carreras || '',
    domicilio: escuela.domicilio || '',
    supervision: escuela.supervision || '',
    logo: '',
    activa: true,
    configuracion: {
      textoPersonalizadoBanner: '',
      estadosPersonalizados: 'pendiente, listo, entregado',
      aniosDisponibles: '2020, 2021, 2022, 2023, 2024, 2025',
      columnasVisibles: {
        dni: true,
        apellido: true,
        nombre: true,
        celular1: true,
        celular2: true,
        email: true,
        anioPedido: true,
        nroAnalitico: true,
        estado: true,
        observaciones: true
      }
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
});

console.log(`Procesadas ${escuelasCompletas.length} escuelas`);

// Guardar el archivo con UTF-8
fs.writeFileSync(escuelasPath, JSON.stringify(escuelasCompletas, null, 2), 'utf8');

console.log(`✅ Archivo actualizado: ${escuelasPath}`);
console.log(`Total de escuelas cargadas: ${escuelasCompletas.length}`);
console.log(`\nPrimeras 5 escuelas:`);
escuelasCompletas.slice(0, 5).forEach(esc => {
  console.log(`  - ${esc.numero}: ${esc.nombre}`);
});
