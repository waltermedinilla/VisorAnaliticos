const fs = require('fs');
const path = require('path');

// Leer el archivo manual con datos limpios
const manualPath = path.join(__dirname, 'escuelas-manual.json');
const escuelasPath = path.join(__dirname, '..', 'data', 'escuelas.json');

const escuelasLimpias = JSON.parse(fs.readFileSync(manualPath, 'utf8'));

// Leer escuelas existentes
let escuelasActuales = [];
try {
  escuelasActuales = JSON.parse(fs.readFileSync(escuelasPath, 'utf8'));
} catch (error) {
  console.log('No se encontró archivo de escuelas existente');
}

console.log(`Importando ${escuelasLimpias.length} escuelas...`);

let contador = escuelasActuales.length + 1;
const escuelasNuevas = [];

escuelasLimpias.forEach(escuela => {
  const escuelaCompleta = {
    id: `esc_${String(contador).padStart(3, '0')}`,
    numero: escuela.numero,
    nombre: escuela.nombre,
    telefono: escuela.telefono,
    email: escuela.email,
    turnos: escuela.turnos,
    localidad: escuela.localidad,
    carreras: escuela.carreras,
    domicilio: escuela.domicilio,
    supervision: escuela.supervision,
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

  escuelasNuevas.push(escuelaCompleta);
  console.log(`✓ ${contador}: ${escuela.nombre} (${escuela.numero})`);
  contador++;
});

// Combinar con las escuelas existentes
const todasLasEscuelas = [...escuelasActuales, ...escuelasNuevas];

// Guardar
fs.writeFileSync(escuelasPath, JSON.stringify(todasLasEscuelas, null, 2), 'utf8');

console.log(`\n✅ ${escuelasNuevas.length} escuelas importadas exitosamente`);
console.log(`Total en base de datos: ${todasLasEscuelas.length}`);
