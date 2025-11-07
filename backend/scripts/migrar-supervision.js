/**
 * Script de Migración: Agregar Supervisión
 *
 * Este script:
 * 1. Agrega campos de supervisión a analíticos existentes
 * 2. Crea un usuario supervisor por defecto
 * 3. Agrega campos a escuelas para supervisión
 *
 * EJECUTAR SOLO UNA VEZ
 */

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

// Rutas de archivos
const ANALITICOS_PATH = path.join(__dirname, '../data/analiticos.json');
const USUARIOS_PATH = path.join(__dirname, '../data/usuarios.json');
const ESCUELAS_PATH = path.join(__dirname, '../data/escuelas.json');

/**
 * Leer archivo JSON
 */
function leerJSON(ruta) {
  try {
    const data = fs.readFileSync(ruta, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error al leer ${ruta}:`, error);
    return null;
  }
}

/**
 * Guardar archivo JSON
 */
function guardarJSON(ruta, data) {
  try {
    fs.writeFileSync(ruta, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error(`Error al guardar ${ruta}:`, error);
    return false;
  }
}

/**
 * 1. Migrar Analíticos: Agregar campos de supervisión
 */
async function migrarAnaliticos() {
  console.log('\n📋 PASO 1: Migrando analíticos...');

  const analiticos = leerJSON(ANALITICOS_PATH);

  if (!analiticos) {
    console.error('❌ No se pudieron leer los analíticos');
    return false;
  }

  let migrados = 0;

  analiticos.forEach(analitico => {
    // Agregar campos de supervisión si no existen
    if (analitico.estadoSupervision === undefined) {
      // Si está listo, marcar como pendiente de supervisión
      if (analitico.estado === 'listo') {
        analitico.estadoSupervision = 'pendiente';
      } else {
        analitico.estadoSupervision = null;
      }
      migrados++;
    }

    if (analitico.supervisadoPor === undefined) {
      analitico.supervisadoPor = null;
      migrados++;
    }

    if (analitico.fechaSupervision === undefined) {
      analitico.fechaSupervision = null;
      migrados++;
    }

    if (analitico.requiereCorreccion === undefined) {
      analitico.requiereCorreccion = false;
      migrados++;
    }
  });

  if (guardarJSON(ANALITICOS_PATH, analiticos)) {
    console.log(`✅ Analíticos migrados: ${analiticos.length} analíticos procesados`);
    console.log(`   - ${analiticos.filter(a => a.estadoSupervision === 'pendiente').length} marcados como pendientes de supervisión`);
    return true;
  } else {
    console.error('❌ Error al guardar analíticos');
    return false;
  }
}

/**
 * 2. Crear Usuario Supervisor por Defecto
 */
async function crearSupervisor() {
  console.log('\n👤 PASO 2: Creando usuario supervisor...');

  const usuarios = leerJSON(USUARIOS_PATH);

  if (!usuarios) {
    console.error('❌ No se pudieron leer los usuarios');
    return false;
  }

  // Verificar si ya existe un supervisor
  const supervisorExistente = usuarios.find(u => u.rol === 'supervision');

  if (supervisorExistente) {
    console.log(`⚠️  Ya existe un supervisor: ${supervisorExistente.nombre}`);
    return true;
  }

  // Crear usuario supervisor por defecto
  const passwordHash = await bcrypt.hash('supervisor123', 10);

  const nuevoSupervisor = {
    id: `usr_${Date.now()}`,
    username: 'supervisor',
    password: passwordHash,
    rol: 'supervision',
    nombre: 'Supervisor General',
    email: 'supervisor@sistema.com',
    activo: true,
    escuelaId: null,
    escuelasAsignadas: ['esc_001'], // Asignar la primera escuela por defecto
    createdAt: new Date().toISOString(),
    lastLogin: null
  };

  usuarios.push(nuevoSupervisor);

  if (guardarJSON(USUARIOS_PATH, usuarios)) {
    console.log('✅ Supervisor creado exitosamente');
    console.log('   Usuario: supervisor');
    console.log('   Contraseña: supervisor123');
    console.log('   Escuelas asignadas: 1 (esc_001)');
    return true;
  } else {
    console.error('❌ Error al guardar usuarios');
    return false;
  }
}

/**
 * 3. Migrar Escuelas: Agregar campos de supervisión
 */
async function migrarEscuelas() {
  console.log('\n🏫 PASO 3: Migrando escuelas...');

  const escuelas = leerJSON(ESCUELAS_PATH);

  if (!escuelas) {
    console.error('❌ No se pudieron leer las escuelas');
    return false;
  }

  let migradas = 0;

  escuelas.forEach(escuela => {
    // Agregar campo requiereSupervision si no existe (por defecto true)
    if (escuela.requiereSupervision === undefined) {
      escuela.requiereSupervision = true;
      migradas++;
    }

    // Agregar campo supervisorAsignado si no existe
    if (escuela.supervisorAsignado === undefined) {
      // Si es esc_001, asignar al supervisor que creamos
      if (escuela.id === 'esc_001') {
        // Este campo se actualizará cuando se cree el supervisor
        escuela.supervisorAsignado = null; // Se asignará después
      } else {
        escuela.supervisorAsignado = null;
      }
      migradas++;
    }
  });

  if (guardarJSON(ESCUELAS_PATH, escuelas)) {
    console.log(`✅ Escuelas migradas: ${escuelas.length} escuelas procesadas`);
    console.log(`   - ${escuelas.filter(e => e.requiereSupervision).length} configuradas para requerir supervisión`);
    return true;
  } else {
    console.error('❌ Error al guardar escuelas');
    return false;
  }
}

/**
 * Ejecutar migración completa
 */
async function ejecutarMigracion() {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║                                                              ║');
  console.log('║     🔄 MIGRACIÓN: ROL SUPERVISIÓN                           ║');
  console.log('║                                                              ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');

  try {
    // Paso 1: Migrar analíticos
    const paso1 = await migrarAnaliticos();

    if (!paso1) {
      console.log('\n❌ Error en Paso 1. Abortando migración.');
      return;
    }

    // Paso 2: Crear supervisor
    const paso2 = await crearSupervisor();

    if (!paso2) {
      console.log('\n❌ Error en Paso 2. Abortando migración.');
      return;
    }

    // Paso 3: Migrar escuelas
    const paso3 = await migrarEscuelas();

    if (!paso3) {
      console.log('\n❌ Error en Paso 3. Abortando migración.');
      return;
    }

    // Resumen
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                                                              ║');
    console.log('║     ✅ MIGRACIÓN COMPLETADA EXITOSAMENTE                    ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('\n📝 RESUMEN:');
    console.log('   ✓ Analíticos migrados');
    console.log('   ✓ Usuario supervisor creado');
    console.log('   ✓ Escuelas configuradas');
    console.log('\n🔐 CREDENCIALES DEL SUPERVISOR:');
    console.log('   Usuario: supervisor');
    console.log('   Contraseña: supervisor123');
    console.log('\n⚠️  IMPORTANTE: Cambia la contraseña después del primer login');
    console.log('\n🎯 PRÓXIMOS PASOS:');
    console.log('   1. Reiniciar el servidor backend');
    console.log('   2. Login con usuario supervisor');
    console.log('   3. Asignar más escuelas al supervisor desde panel CONTROL');

  } catch (error) {
    console.error('\n❌ Error durante la migración:', error);
  }
}

// Ejecutar migración
ejecutarMigracion();
