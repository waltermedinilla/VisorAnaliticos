/**
 * Utilidad para generar códigos únicos
 * Genera códigos QR únicos con formato AN-YYYY-NNNNN
 */

const Solicitud = require('../models/Solicitud');

/**
 * Genera un código QR único
 * Formato: AN-2025-00001
 * @returns {Promise<string>} Código QR único
 */
const generarCodigoQR = async () => {
  const year = new Date().getFullYear();
  const prefix = `AN-${year}-`;

  // Buscar el último código generado en este año
  const ultimaSolicitud = await Solicitud
    .findOne({ codigo_qr: new RegExp(`^${prefix}`) })
    .sort({ codigo_qr: -1 })
    .select('codigo_qr');

  let nuevoNumero = 1;

  if (ultimaSolicitud) {
    // Extraer el número del último código
    const ultimoNumero = parseInt(ultimaSolicitud.codigo_qr.split('-')[2]);
    nuevoNumero = ultimoNumero + 1;
  }

  // Formatear el número con ceros a la izquierda (5 dígitos)
  const numeroFormateado = nuevoNumero.toString().padStart(5, '0');

  return `${prefix}${numeroFormateado}`;
};

/**
 * Verifica si un código QR ya existe
 * @param {string} codigo - Código QR a verificar
 * @returns {Promise<boolean>} True si existe, false si no
 */
const codigoExiste = async (codigo) => {
  const solicitud = await Solicitud.findOne({ codigo_qr: codigo });
  return !!solicitud;
};

/**
 * Genera un código QR único asegurando que no exista
 * @returns {Promise<string>} Código QR único
 */
const generarCodigoUnico = async () => {
  let codigo;
  let existe = true;

  // Intentar generar código hasta encontrar uno único
  while (existe) {
    codigo = await generarCodigoQR();
    existe = await codigoExiste(codigo);
  }

  return codigo;
};

module.exports = {
  generarCodigoQR,
  generarCodigoUnico,
  codigoExiste
};
