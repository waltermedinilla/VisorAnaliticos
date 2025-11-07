/**
 * Script de Migración: Agregar Sistema de Workflow
 *
 * Este script migra los analíticos del sistema antiguo (estados simples)
 * al nuevo sistema de workflow (10 estados con historial completo)
 *
 * EJECUTAR SOLO UNA VEZ
 */

const fs = require('fs');
const path = require('path');

// Importar módulo de workflow
const workflow = require('../utils/workflow');

// Rutas de archivos
const ANALITICOS_PATH = path.join(__dirname, '../data/analiticos.json');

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
 * Mapear estado antiguo a estado de workflow
 *
 * Lógica de migración:
 * - pendiente → confeccion (está siendo confeccionado)
 * - listo + sin supervisión → revision_pendiente (listo para revisar)
 * - listo + supervision:pendiente → revision_pendiente
 * - listo + supervision:aprobado → firmado (consideramos que ya pasó todo el flujo)
 * - listo + supervision:rechazado → rechazado
 * - entregado → entregado
 */
function mapearEstadoAntiguo(analitico) {
  const estado = analitico.estado || 'pendiente';
  const estadoSupervision = analitico.estadoSupervision;

  // Mapeo de estados
  switch (estado) {
    case 'pendiente':
      // Si está pendiente, está en confección
      return workflow.ESTADOS_WORKFLOW.CONFECCION;

    case 'listo':
      // Si está listo, depende de la supervisión
      if (!estadoSupervision || estadoSupervision === 'pendiente') {
        // Listo y pendiente de supervisión = esperando revisión
        return workflow.ESTADOS_WORKFLOW.REVISION_PENDIENTE;
      } else if (estadoSupervision === 'aprobado') {
        // Aprobado = asumimos que ya pasó todo el flujo (firmado)
        return workflow.ESTADOS_WORKFLOW.FIRMADO;
      } else if (estadoSupervision === 'rechazado') {
        // Rechazado = necesita correcciones
        return workflow.ESTADOS_WORKFLOW.RECHAZADO;
      }
      // Por defecto, listo = esperando revisión
      return workflow.ESTADOS_WORKFLOW.REVISION_PENDIENTE;

    case 'entregado':
      // Entregado = estado final
      return workflow.ESTADOS_WORKFLOW.ENTREGADO;

    default:
      // Por defecto, confección
      return workflow.ESTADOS_WORKFLOW.CONFECCION;
  }
}

/**
 * Crear historial inicial basado en el estado migrado
 */
function crearHistorialInicial(analitico, estadoWorkflow) {
  const historial = [];

  // Movimiento inicial al estado migrado
  historial.push({
    estado: estadoWorkflow,
    fecha: analitico.updatedAt || analitico.createdAt || new Date().toISOString(),
    usuario: 'sistema',
    usuarioNombre: 'Sistema',
    usuarioRol: 'sistema',
    observacion: 'Migración automática al nuevo sistema de workflow'
  });

  // Si hay observaciones antiguas, agregar como movimiento histórico
  if (Array.isArray(analitico.observaciones) && analitico.observaciones.length > 0) {
    // Tomar la observación más reciente (primera en el array)
    const ultimaObservacion = analitico.observaciones[0];

    // Si es de supervisión, agregar al historial
    if (ultimaObservacion.texto.includes('APROBADO') || ultimaObservacion.texto.includes('RECHAZADO')) {
      const estadoObservacion = ultimaObservacion.texto.includes('APROBADO')
        ? workflow.ESTADOS_WORKFLOW.APROBADO_REVISION
        : workflow.ESTADOS_WORKFLOW.RECHAZADO;

      historial.push({
        estado: estadoObservacion,
        fecha: ultimaObservacion.fecha || analitico.fechaSupervision || analitico.updatedAt,
        usuario: analitico.supervisadoPor || 'sistema',
        usuarioNombre: ultimaObservacion.usuario || 'Supervisor',
        usuarioRol: 'supervision',
        observacion: ultimaObservacion.texto
      });
    }
  }

  return historial;
}

/**
 * Migrar Analíticos: Agregar sistema de workflow
 */
async function migrarAnaliticos() {
  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║                                                              ║');
  console.log('║     🔄 MIGRACIÓN: SISTEMA DE WORKFLOW                       ║');
  console.log('║                                                              ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');

  console.log('📋 PASO 1: Leyendo analíticos existentes...\n');

  const analiticos = leerJSON(ANALITICOS_PATH);

  if (!analiticos) {
    console.error('❌ No se pudieron leer los analíticos');
    return false;
  }

  console.log(`✅ ${analiticos.length} analíticos encontrados\n`);

  console.log('📋 PASO 2: Migrando cada analítico...\n');

  let migrados = 0;
  let yaConWorkflow = 0;

  // Estadísticas de migración
  const estadisticas = {};
  Object.values(workflow.ESTADOS_WORKFLOW).forEach(estado => {
    estadisticas[estado] = 0;
  });

  analiticos.forEach((analitico, index) => {
    // Verificar si ya tiene workflow
    if (analitico.estadoWorkflow) {
      yaConWorkflow++;
      console.log(`⏭️  Analítico ${analitico.dni} ya tiene workflow (${analitico.estadoWorkflow})`);
      return;
    }

    // Mapear estado antiguo a nuevo
    const estadoWorkflow = mapearEstadoAntiguo(analitico);

    // Agregar campo de workflow
    analitico.estadoWorkflow = estadoWorkflow;
    estadisticas[estadoWorkflow]++;

    // Crear historial inicial
    analitico.historialWorkflow = crearHistorialInicial(analitico, estadoWorkflow);

    // Inicializar campos nuevos
    if (!analitico.revisionesRealizadas) {
      analitico.revisionesRealizadas = 0;
    }

    if (analitico.estadoSupervision === 'rechazado') {
      analitico.revisionesRealizadas = 1;
    }

    if (!analitico.fechaFirma && estadoWorkflow === workflow.ESTADOS_WORKFLOW.FIRMADO) {
      analitico.fechaFirma = analitico.fechaSupervision || analitico.updatedAt;
    }

    if (!analitico.firmadoPor && analitico.supervisadoPor && estadoWorkflow === workflow.ESTADOS_WORKFLOW.FIRMADO) {
      analitico.firmadoPor = analitico.supervisadoPor;
      analitico.firmadoPorNombre = 'Supervisor';
    }

    migrados++;

    console.log(`✅ ${index + 1}/${analiticos.length} - DNI ${analitico.dni}: ${analitico.estado} → ${estadoWorkflow}`);
  });

  console.log('\n📋 PASO 3: Guardando cambios...\n');

  if (guardarJSON(ANALITICOS_PATH, analiticos)) {
    console.log('✅ Cambios guardados exitosamente\n');

    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║                                                              ║');
    console.log('║     ✅ MIGRACIÓN COMPLETADA EXITOSAMENTE                    ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');

    console.log('📊 ESTADÍSTICAS DE MIGRACIÓN:\n');
    console.log(`   Total analíticos:        ${analiticos.length}`);
    console.log(`   Migrados:                ${migrados}`);
    console.log(`   Ya tenían workflow:      ${yaConWorkflow}\n`);

    console.log('📊 DISTRIBUCIÓN POR ESTADO:\n');
    Object.entries(estadisticas).forEach(([estado, cantidad]) => {
      if (cantidad > 0) {
        const meta = workflow.METADATOS_ESTADOS[estado];
        console.log(`   ${meta.icono} ${meta.nombre.padEnd(20)} ${cantidad}`);
      }
    });

    console.log('\n✅ CAMPOS AGREGADOS A CADA ANALÍTICO:');
    console.log('   • estadoWorkflow          (Estado actual en el flujo)');
    console.log('   • historialWorkflow       (Array con historial completo)');
    console.log('   • revisionesRealizadas    (Contador de revisiones)');
    console.log('   • fechaFirma              (Fecha de firma del supervisor)');
    console.log('   • firmadoPor              (ID del supervisor que firmó)');
    console.log('   • firmadoPorNombre        (Nombre del supervisor)');

    console.log('\n🔒 COMPATIBILIDAD:');
    console.log('   Los campos antiguos se mantienen para retrocompatibilidad:');
    console.log('   • estado                  (mantiene: pendiente, listo, entregado)');
    console.log('   • estadoSupervision       (mantiene: pendiente, aprobado, rechazado)');

    console.log('\n🚀 PRÓXIMOS PASOS:');
    console.log('   1. Reiniciar el servidor backend');
    console.log('   2. Probar endpoints de workflow:');
    console.log('      GET  /api/analiticos/:dni/workflow/historial');
    console.log('      POST /api/analiticos/:dni/workflow/transicion');
    console.log('   3. Actualizar dashboards frontend');

    console.log('\n⚠️  IMPORTANTE:');
    console.log('   El sistema ahora utiliza el campo estadoWorkflow.');
    console.log('   Los campos antiguos se mantienen pero ya no se actualizan.');
    console.log('   Migra gradualmente el frontend para usar el nuevo sistema.\n');

    return true;
  } else {
    console.error('❌ Error al guardar los cambios');
    return false;
  }
}

/**
 * Ejecutar migración
 */
async function ejecutar() {
  try {
    const resultado = await migrarAnaliticos();

    if (!resultado) {
      console.error('\n❌ La migración falló');
      process.exit(1);
    }

    console.log('✅ Migración completada con éxito');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error durante la migración:', error);
    process.exit(1);
  }
}

// Ejecutar migración
ejecutar();
