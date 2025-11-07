/**
 * Workflow - Gestión de estados y transiciones de analíticos
 *
 * Este módulo maneja el flujo completo de un analítico escolar:
 * Pedido → Confección → Revisión → Aprobación → Firma → Custodia → Entrega
 */

// ============================================
// CONSTANTES DE ESTADOS
// ============================================

const ESTADOS_WORKFLOW = {
  PEDIDO: 'pedido',                         // Solicitud inicial del estudiante
  CONFECCION: 'confeccion',                 // Escuela está confeccionando el analítico
  REVISION_PENDIENTE: 'revision_pendiente', // Enviado a supervisión para primera revisión
  RECHAZADO: 'rechazado',                   // Rechazado (debe corregirse)
  APROBADO_REVISION: 'aprobado_revision',   // Aprobada la primera revisión
  EN_ESCUELA: 'en_escuela',                 // Devuelto a escuela para preparar firma
  FIRMA_PENDIENTE: 'firma_pendiente',       // Enviado a supervisión para firma
  FIRMADO: 'firmado',                       // Firmado por supervisión
  CUSTODIA: 'custodia',                     // En custodia de la escuela
  ENTREGADO: 'entregado'                    // Entregado al estudiante (estado final)
};

// ============================================
// TRANSICIONES VÁLIDAS
// ============================================

/**
 * Define qué transiciones de estado son válidas
 * Formato: 'estadoActual': ['estado1', 'estado2', ...]
 */
const TRANSICIONES_VALIDAS = {
  [ESTADOS_WORKFLOW.PEDIDO]: [
    ESTADOS_WORKFLOW.CONFECCION
  ],

  [ESTADOS_WORKFLOW.CONFECCION]: [
    ESTADOS_WORKFLOW.REVISION_PENDIENTE
  ],

  [ESTADOS_WORKFLOW.REVISION_PENDIENTE]: [
    ESTADOS_WORKFLOW.RECHAZADO,
    ESTADOS_WORKFLOW.APROBADO_REVISION
  ],

  [ESTADOS_WORKFLOW.RECHAZADO]: [
    ESTADOS_WORKFLOW.CONFECCION  // Vuelve a confección para corregir
  ],

  [ESTADOS_WORKFLOW.APROBADO_REVISION]: [
    ESTADOS_WORKFLOW.EN_ESCUELA
  ],

  [ESTADOS_WORKFLOW.EN_ESCUELA]: [
    ESTADOS_WORKFLOW.FIRMA_PENDIENTE
  ],

  [ESTADOS_WORKFLOW.FIRMA_PENDIENTE]: [
    ESTADOS_WORKFLOW.FIRMADO,
    ESTADOS_WORKFLOW.RECHAZADO  // Puede rechazarse también en firma
  ],

  [ESTADOS_WORKFLOW.FIRMADO]: [
    ESTADOS_WORKFLOW.CUSTODIA
  ],

  [ESTADOS_WORKFLOW.CUSTODIA]: [
    ESTADOS_WORKFLOW.ENTREGADO
  ],

  [ESTADOS_WORKFLOW.ENTREGADO]: []  // Estado final, no hay más transiciones
};

// ============================================
// PERMISOS POR ROL
// ============================================

/**
 * Define qué rol puede realizar cada transición
 * Formato: 'estadoOrigen->estadoDestino': ['rol1', 'rol2']
 */
const PERMISOS_TRANSICION = {
  // Escuela
  [`${ESTADOS_WORKFLOW.PEDIDO}->${ESTADOS_WORKFLOW.CONFECCION}`]: ['escuela', 'control'],
  [`${ESTADOS_WORKFLOW.CONFECCION}->${ESTADOS_WORKFLOW.REVISION_PENDIENTE}`]: ['escuela', 'control'],
  [`${ESTADOS_WORKFLOW.RECHAZADO}->${ESTADOS_WORKFLOW.CONFECCION}`]: ['escuela', 'control'],
  [`${ESTADOS_WORKFLOW.EN_ESCUELA}->${ESTADOS_WORKFLOW.FIRMA_PENDIENTE}`]: ['escuela', 'control'],
  [`${ESTADOS_WORKFLOW.CUSTODIA}->${ESTADOS_WORKFLOW.ENTREGADO}`]: ['escuela', 'control'],

  // Supervisión
  [`${ESTADOS_WORKFLOW.REVISION_PENDIENTE}->${ESTADOS_WORKFLOW.RECHAZADO}`]: ['supervision', 'control'],
  [`${ESTADOS_WORKFLOW.REVISION_PENDIENTE}->${ESTADOS_WORKFLOW.APROBADO_REVISION}`]: ['supervision', 'control'],
  [`${ESTADOS_WORKFLOW.APROBADO_REVISION}->${ESTADOS_WORKFLOW.EN_ESCUELA}`]: ['supervision', 'control'],
  [`${ESTADOS_WORKFLOW.FIRMA_PENDIENTE}->${ESTADOS_WORKFLOW.FIRMADO}`]: ['supervision', 'control'],
  [`${ESTADOS_WORKFLOW.FIRMA_PENDIENTE}->${ESTADOS_WORKFLOW.RECHAZADO}`]: ['supervision', 'control'],
  [`${ESTADOS_WORKFLOW.FIRMADO}->${ESTADOS_WORKFLOW.CUSTODIA}`]: ['supervision', 'control']
};

// ============================================
// METADATOS DE ESTADOS
// ============================================

/**
 * Información visual y descriptiva de cada estado
 */
const METADATOS_ESTADOS = {
  [ESTADOS_WORKFLOW.PEDIDO]: {
    nombre: 'Pedido',
    icono: '📋',
    color: '#6c757d',
    descripcion: 'Solicitud inicial del estudiante'
  },
  [ESTADOS_WORKFLOW.CONFECCION]: {
    nombre: 'Confección',
    icono: '✏️',
    color: '#17a2b8',
    descripcion: 'Analítico en proceso de confección'
  },
  [ESTADOS_WORKFLOW.REVISION_PENDIENTE]: {
    nombre: 'Revisión Pendiente',
    icono: '🔍',
    color: '#ffc107',
    descripcion: 'Esperando primera revisión del supervisor'
  },
  [ESTADOS_WORKFLOW.RECHAZADO]: {
    nombre: 'Rechazado',
    icono: '❌',
    color: '#dc3545',
    descripcion: 'Requiere correcciones'
  },
  [ESTADOS_WORKFLOW.APROBADO_REVISION]: {
    nombre: 'Revisión Aprobada',
    icono: '✅',
    color: '#28a745',
    descripcion: 'Primera revisión aprobada'
  },
  [ESTADOS_WORKFLOW.EN_ESCUELA]: {
    nombre: 'En Escuela',
    icono: '🏫',
    color: '#17a2b8',
    descripcion: 'En escuela para preparar firma'
  },
  [ESTADOS_WORKFLOW.FIRMA_PENDIENTE]: {
    nombre: 'Firma Pendiente',
    icono: '✍️',
    color: '#ffc107',
    descripcion: 'Esperando firma del supervisor'
  },
  [ESTADOS_WORKFLOW.FIRMADO]: {
    nombre: 'Firmado',
    icono: '📝',
    color: '#28a745',
    descripcion: 'Analítico firmado por supervisor'
  },
  [ESTADOS_WORKFLOW.CUSTODIA]: {
    nombre: 'Custodia',
    icono: '🔒',
    color: '#17a2b8',
    descripcion: 'En custodia de la escuela'
  },
  [ESTADOS_WORKFLOW.ENTREGADO]: {
    nombre: 'Entregado',
    icono: '🎓',
    color: '#6f42c1',
    descripcion: 'Entregado al estudiante'
  }
};

// ============================================
// FUNCIONES DE VALIDACIÓN
// ============================================

/**
 * Verifica si una transición de estado es válida
 * @param {string} estadoActual - Estado actual del analítico
 * @param {string} estadoNuevo - Estado al que se quiere transicionar
 * @returns {boolean} true si la transición es válida
 */
function esTransicionValida(estadoActual, estadoNuevo) {
  // Verificar que los estados existen
  if (!Object.values(ESTADOS_WORKFLOW).includes(estadoActual)) {
    return false;
  }

  if (!Object.values(ESTADOS_WORKFLOW).includes(estadoNuevo)) {
    return false;
  }

  // Verificar que la transición está permitida
  const transicionesPermitidas = TRANSICIONES_VALIDAS[estadoActual] || [];
  return transicionesPermitidas.includes(estadoNuevo);
}

/**
 * Verifica si un usuario tiene permiso para realizar una transición
 * @param {string} estadoActual - Estado actual del analítico
 * @param {string} estadoNuevo - Estado al que se quiere transicionar
 * @param {string} rolUsuario - Rol del usuario ('escuela', 'supervision', 'control')
 * @returns {boolean} true si el usuario tiene permiso
 */
function tienePermisoTransicion(estadoActual, estadoNuevo, rolUsuario) {
  const clave = `${estadoActual}->${estadoNuevo}`;
  const rolesPermitidos = PERMISOS_TRANSICION[clave] || [];
  return rolesPermitidos.includes(rolUsuario);
}

/**
 * Obtiene las transiciones disponibles para un estado y rol
 * @param {string} estadoActual - Estado actual del analítico
 * @param {string} rolUsuario - Rol del usuario
 * @returns {Array} Array de objetos con estados disponibles y sus metadatos
 */
function obtenerTransicionesDisponibles(estadoActual, rolUsuario) {
  const transicionesPosibles = TRANSICIONES_VALIDAS[estadoActual] || [];

  return transicionesPosibles
    .filter(estadoDestino => tienePermisoTransicion(estadoActual, estadoDestino, rolUsuario))
    .map(estadoDestino => ({
      estado: estadoDestino,
      ...METADATOS_ESTADOS[estadoDestino]
    }));
}

// ============================================
// FUNCIONES DE HISTORIAL
// ============================================

/**
 * Agrega un movimiento al historial de workflow
 * @param {Object} analitico - El analítico a modificar
 * @param {string} nuevoEstado - El nuevo estado
 * @param {Object} usuario - Objeto con datos del usuario (id, nombre, rol)
 * @param {string} observacion - Observación opcional
 * @returns {Object} El analítico modificado
 */
function agregarMovimientoHistorial(analitico, nuevoEstado, usuario, observacion = '') {
  // Inicializar historial si no existe
  if (!Array.isArray(analitico.historialWorkflow)) {
    analitico.historialWorkflow = [];
  }

  // Crear movimiento
  const movimiento = {
    estado: nuevoEstado,
    fecha: new Date().toISOString(),
    usuario: usuario.id || 'sistema',
    usuarioNombre: usuario.nombre || usuario.username || 'Sistema',
    usuarioRol: usuario.rol || 'sistema',
    observacion: observacion || ''
  };

  // Agregar al historial (los más recientes primero)
  analitico.historialWorkflow.unshift(movimiento);

  return analitico;
}

/**
 * Obtiene el último movimiento del historial
 * @param {Object} analitico - El analítico
 * @returns {Object|null} El último movimiento o null
 */
function obtenerUltimoMovimiento(analitico) {
  if (!Array.isArray(analitico.historialWorkflow) || analitico.historialWorkflow.length === 0) {
    return null;
  }

  return analitico.historialWorkflow[0];
}

/**
 * Cuenta cuántas veces se rechazó el analítico
 * @param {Object} analitico - El analítico
 * @returns {number} Cantidad de rechazos
 */
function contarRechazos(analitico) {
  if (!Array.isArray(analitico.historialWorkflow)) {
    return 0;
  }

  return analitico.historialWorkflow.filter(
    m => m.estado === ESTADOS_WORKFLOW.RECHAZADO
  ).length;
}

/**
 * Verifica si el analítico está en un estado que requiere acción del supervisor
 * @param {string} estado - Estado del workflow
 * @returns {boolean} true si requiere acción del supervisor
 */
function requiereAccionSupervisor(estado) {
  return [
    ESTADOS_WORKFLOW.REVISION_PENDIENTE,
    ESTADOS_WORKFLOW.FIRMA_PENDIENTE
  ].includes(estado);
}

/**
 * Verifica si el analítico está en un estado que requiere acción de la escuela
 * @param {string} estado - Estado del workflow
 * @returns {boolean} true si requiere acción de la escuela
 */
function requiereAccionEscuela(estado) {
  return [
    ESTADOS_WORKFLOW.PEDIDO,
    ESTADOS_WORKFLOW.CONFECCION,
    ESTADOS_WORKFLOW.RECHAZADO,
    ESTADOS_WORKFLOW.EN_ESCUELA,
    ESTADOS_WORKFLOW.CUSTODIA
  ].includes(estado);
}

// ============================================
// FUNCIONES DE TRANSICIÓN
// ============================================

/**
 * Ejecuta una transición de estado
 * @param {Object} analitico - El analítico a transicionar
 * @param {string} nuevoEstado - El nuevo estado
 * @param {Object} usuario - Objeto con datos del usuario
 * @param {string} observacion - Observación de la transición
 * @returns {Object} Objeto con resultado { success, error, analitico }
 */
function ejecutarTransicion(analitico, nuevoEstado, usuario, observacion = '') {
  const estadoActual = analitico.estadoWorkflow || ESTADOS_WORKFLOW.PEDIDO;

  // Validar que la transición es válida
  if (!esTransicionValida(estadoActual, nuevoEstado)) {
    return {
      success: false,
      error: `Transición inválida: ${estadoActual} → ${nuevoEstado}`,
      analitico: null
    };
  }

  // Validar permisos
  if (!tienePermisoTransicion(estadoActual, nuevoEstado, usuario.rol)) {
    return {
      success: false,
      error: `No tienes permiso para realizar esta transición (rol: ${usuario.rol})`,
      analitico: null
    };
  }

  // Actualizar estado
  analitico.estadoWorkflow = nuevoEstado;
  analitico.updatedAt = new Date().toISOString();

  // Agregar al historial
  agregarMovimientoHistorial(analitico, nuevoEstado, usuario, observacion);

  // Actualizar campos específicos según el estado
  switch (nuevoEstado) {
    case ESTADOS_WORKFLOW.FIRMADO:
      analitico.fechaFirma = new Date().toISOString();
      analitico.firmadoPor = usuario.id;
      analitico.firmadoPorNombre = usuario.nombre || usuario.username;
      break;

    case ESTADOS_WORKFLOW.RECHAZADO:
      if (!analitico.revisionesRealizadas) {
        analitico.revisionesRealizadas = 0;
      }
      analitico.revisionesRealizadas++;
      analitico.requiereCorreccion = true;
      break;

    case ESTADOS_WORKFLOW.APROBADO_REVISION:
    case ESTADOS_WORKFLOW.FIRMADO:
      analitico.requiereCorreccion = false;
      break;
  }

  return {
    success: true,
    error: null,
    analitico: analitico
  };
}

// ============================================
// EXPORTS
// ============================================

module.exports = {
  // Constantes
  ESTADOS_WORKFLOW,
  TRANSICIONES_VALIDAS,
  PERMISOS_TRANSICION,
  METADATOS_ESTADOS,

  // Funciones de validación
  esTransicionValida,
  tienePermisoTransicion,
  obtenerTransicionesDisponibles,

  // Funciones de historial
  agregarMovimientoHistorial,
  obtenerUltimoMovimiento,
  contarRechazos,
  requiereAccionSupervisor,
  requiereAccionEscuela,

  // Funciones de transición
  ejecutarTransicion
};
