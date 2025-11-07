/**
 * Servidor Backend - Visor de Analíticos
 * Sistema simplificado con almacenamiento en JSON
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Módulo de workflow
const workflow = require('./utils/workflow');

// Crear aplicación Express
const app = express();
const PORT = process.env.PORT || 1234;

// Rutas de archivos de datos
const DATA_FILE = path.join(__dirname, 'data', 'analiticos.json');
const CONFIG_FILE = path.join(__dirname, 'data', 'configuracion.json');
const USUARIOS_FILE = path.join(__dirname, 'data', 'usuarios.json');
const ESCUELAS_FILE = path.join(__dirname, 'data', 'escuelas.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads', 'documentos');

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Crear directorio si no existe
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    // Generar nombre único: dni_tipo_timestamp.extension
    const dni = req.params.dni;
    const tipo = req.params.tipo;
    const extension = path.extname(file.originalname);
    const filename = `${dni}_${tipo}_${Date.now()}${extension}`;
    cb(null, filename);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB máximo
  fileFilter: function (req, file, cb) {
    // Aceptar solo imágenes y PDFs
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos de imagen (JPG, PNG) o PDF'));
    }
  }
});

// ============================================
// FUNCIONES DE DATOS
// ============================================

/**
 * Leer analíticos desde el archivo JSON
 */
function leerAnaliticos() {
  try {
    // Crear carpeta data si no existe
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Crear archivo si no existe
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
      return [];
    }

    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error al leer analíticos:', error);
    return [];
  }
}

/**
 * Guardar analíticos en el archivo JSON
 */
function guardarAnaliticos(analiticos) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(analiticos, null, 2));
    return true;
  } catch (error) {
    console.error('Error al guardar analíticos:', error);
    return false;
  }
}

/**
 * Generar ID único
 */
function generarId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Leer configuración desde el archivo JSON
 */
function leerConfiguracion() {
  try {
    const dataDir = path.dirname(CONFIG_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(CONFIG_FILE)) {
      const configDefault = {
        nombreEscuela: '',
        direccion: '',
        telefono: '',
        email: '',
        logo: '',
        tipoDB: 'json',
        urlAPI: '',
        dbUsuario: '',
        dbPassword: '',
        mcpEnabled: false,
        mcpServerURL: '',
        mcpApiKey: '',
        mcpModelo: 'gpt-4',
        mcpTimeout: 30,
        puertoBackend: 1234,
        puertoFrontend: 1111,
        estadosPersonalizados: 'pendiente, listo, entregado',
        aniosDisponibles: '2020, 2021, 2022, 2023, 2024, 2025',
        textoPersonalizadoBanner: '',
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
      };
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(configDefault, null, 2));
      return configDefault;
    }

    const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error al leer configuración:', error);
    return {};
  }
}

/**
 * Guardar configuración en el archivo JSON
 */
function guardarConfiguracion(config) {
  try {
    // Calcular tamaño aproximado
    const jsonString = JSON.stringify(config, null, 2);
    const sizeInMB = (Buffer.byteLength(jsonString, 'utf8') / 1024 / 1024).toFixed(2);

    console.log(`📝 Guardando configuración (${sizeInMB} MB)...`);

    fs.writeFileSync(CONFIG_FILE, jsonString);

    console.log('✅ Archivo guardado exitosamente');
    return true;
  } catch (error) {
    console.error('❌ Error al guardar configuración:', error.message);
    console.error('   Stack:', error.stack);
    return false;
  }
}

/**
 * Helper: Agregar observación al historial
 */
function agregarObservacion(analitico, textoObservacion, usuario) {
  // Migrar observaciones antiguas (string) a nuevo formato (array)
  if (typeof analitico.observaciones === 'string' && analitico.observaciones.trim()) {
    analitico.observaciones = [{
      texto: analitico.observaciones,
      fecha: analitico.createdAt || new Date().toISOString(),
      usuario: 'Sistema'
    }];
  } else if (!Array.isArray(analitico.observaciones)) {
    analitico.observaciones = [];
  }

  // Agregar nueva observación al principio del array
  if (textoObservacion && textoObservacion.trim()) {
    analitico.observaciones.unshift({
      texto: textoObservacion.trim(),
      fecha: new Date().toISOString(),
      usuario: usuario || 'Sistema'
    });
  }

  return analitico;
}

/**
 * Leer usuarios desde el archivo JSON
 */
function leerUsuarios() {
  try {
    const dataDir = path.dirname(USUARIOS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(USUARIOS_FILE)) {
      fs.writeFileSync(USUARIOS_FILE, JSON.stringify([], null, 2));
      return [];
    }

    const data = fs.readFileSync(USUARIOS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error al leer usuarios:', error);
    return [];
  }
}

/**
 * Guardar usuarios en el archivo JSON
 */
function guardarUsuarios(usuarios) {
  try {
    fs.writeFileSync(USUARIOS_FILE, JSON.stringify(usuarios, null, 2));
    return true;
  } catch (error) {
    console.error('Error al guardar usuarios:', error);
    return false;
  }
}

/**
 * Leer escuelas desde el archivo JSON
 */
function leerEscuelas() {
  try {
    const dataDir = path.dirname(ESCUELAS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(ESCUELAS_FILE)) {
      const escuelasDefault = [
        {
          id: 'esc_001',
          nombre: 'Escuela Ejemplo',
          direccion: 'Calle Falsa 123',
          telefono: '011-1234-5678',
          email: 'contacto@escuela.edu.ar',
          activo: true,
          createdAt: new Date().toISOString()
        }
      ];
      fs.writeFileSync(ESCUELAS_FILE, JSON.stringify(escuelasDefault, null, 2));
      return escuelasDefault;
    }

    const data = fs.readFileSync(ESCUELAS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error al leer escuelas:', error);
    return [];
  }
}

/**
 * Guardar escuelas en el archivo JSON
 */
function guardarEscuelas(escuelas) {
  try {
    fs.writeFileSync(ESCUELAS_FILE, JSON.stringify(escuelas, null, 2));
    return true;
  } catch (error) {
    console.error('Error al guardar escuelas:', error);
    return false;
  }
}

// ============================================
// MIDDLEWARE
// ============================================

// CORS - Permitir peticiones desde el frontend
app.use(cors());

// Parser de JSON (aumentado límite para logos en Base64)
app.use(express.json({ limit: '10mb' }));

// Parser de URL-encoded (aumentado límite)
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logger de requests
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// ============================================
// ENDPOINTS
// ============================================

/**
 * GET /api/health
 * Health check - Verifica que la API está funcionando
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'API de Analíticos funcionando correctamente',
    timestamp: new Date().toISOString(),
    storage: 'JSON File',
    version: '2.0.0'
  });
});

// ============================================
// ENDPOINTS DE ANALÍTICOS
// ============================================

/**
 * GET /api/analiticos
 * Obtiene todos los analíticos
 */
app.get('/api/analiticos', (req, res) => {
  try {
    const analiticos = leerAnaliticos();

    res.json({
      success: true,
      count: analiticos.length,
      data: analiticos
    });
  } catch (error) {
    console.error('Error al obtener analíticos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener los analíticos'
    });
  }
});

/**
 * GET /api/analiticos/:dni
 * Busca un analítico por DNI
 */
app.get('/api/analiticos/:dni', (req, res) => {
  try {
    const { dni } = req.params;

    // Validar que el DNI sea numérico
    if (!/^\d+$/.test(dni)) {
      return res.status(400).json({
        success: false,
        error: 'El DNI debe contener solo números'
      });
    }

    const analiticos = leerAnaliticos();
    const analitico = analiticos.find(a => a.dni === dni);

    if (analitico) {
      res.json({
        success: true,
        data: analitico
      });
    } else {
      res.status(404).json({
        success: false,
        error: `No se encontró ningún analítico para el DNI ${dni}`
      });
    }
  } catch (error) {
    console.error('Error al buscar analítico:', error);
    res.status(500).json({
      success: false,
      error: 'Error al buscar el analítico'
    });
  }
});

/**
 * POST /api/analiticos/solicitud-publica
 * Endpoint PÚBLICO para solicitudes desde el visor
 */
app.post('/api/analiticos/solicitud-publica', (req, res) => {
  try {
    const { dni, apellido, nombre, celular1, email } = req.body;

    // Validaciones
    if (!dni || !apellido || !nombre) {
      return res.status(400).json({
        success: false,
        error: 'DNI, apellido y nombre son obligatorios'
      });
    }

    // Validar formato DNI
    if (!/^\d{7,8}$/.test(dni)) {
      return res.status(400).json({
        success: false,
        error: 'El DNI debe tener 7 u 8 dígitos'
      });
    }

    const analiticos = leerAnaliticos();

    // Verificar que no exista el DNI
    if (analiticos.find(a => a.dni === dni)) {
      return res.status(409).json({
        success: false,
        error: 'Ya existe un analítico con ese DNI'
      });
    }

    // Crear nueva solicitud pública
    const nuevaSolicitud = {
      id: generarId(),
      escuelaId: 'esc_001',
      dni,
      apellido: apellido.trim(),
      nombre: nombre.trim(),
      estado: 'pendiente',
      observaciones: [{
        texto: 'Solicitud realizada desde el visor público',
        fecha: new Date().toISOString(),
        usuario: 'Sistema'
      }],
      anioPedido: new Date().getFullYear(),
      nroAnalitico: '',
      activo: true,
      celular1: celular1 || '',
      celular2: '',
      email: email || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    analiticos.push(nuevaSolicitud);

    if (guardarAnaliticos(analiticos)) {
      console.log(`📝 Solicitud pública creada: DNI ${dni} - ${apellido}, ${nombre}`);
      res.status(201).json({
        success: true,
        message: 'Solicitud registrada exitosamente. Te contactaremos pronto.',
        data: nuevaSolicitud
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al guardar la solicitud'
      });
    }
  } catch (error) {
    console.error('Error al crear solicitud pública:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar la solicitud'
    });
  }
});

/**
 * POST /api/analiticos
 * Crea un nuevo registro de analítico
 */
app.post('/api/analiticos', (req, res) => {
  try {
    const { dni, apellido, nombre, estado, observaciones, anioPedido, nroAnalitico, celular1, celular2, email } = req.body;

    // Validaciones
    if (!dni || !apellido || !nombre) {
      return res.status(400).json({
        success: false,
        error: 'DNI, apellido y nombre son obligatorios'
      });
    }

    // Validar formato DNI
    if (!/^\d{7,8}$/.test(dni)) {
      return res.status(400).json({
        success: false,
        error: 'El DNI debe tener 7 u 8 dígitos'
      });
    }

    const analiticos = leerAnaliticos();

    // Verificar que no exista el DNI
    if (analiticos.find(a => a.dni === dni)) {
      return res.status(409).json({
        success: false,
        error: 'Ya existe un analítico con ese DNI'
      });
    }

    // Preparar observaciones en formato de historial
    let observacionesArray = [];
    if (observaciones && observaciones.trim()) {
      observacionesArray = [{
        texto: observaciones.trim(),
        fecha: new Date().toISOString(),
        usuario: 'Sistema'
      }];
    }

    // Crear nuevo analítico
    const nuevoAnalitico = {
      id: generarId(),
      escuelaId: 'esc_001',
      dni,
      apellido: apellido.trim(),
      nombre: nombre.trim(),
      estado: estado || 'pendiente',
      observaciones: observacionesArray,
      anioPedido: anioPedido || new Date().getFullYear(),
      nroAnalitico: nroAnalitico || '',
      activo: true,
      celular1: celular1 || '',
      celular2: celular2 || '',
      email: email || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    analiticos.push(nuevoAnalitico);

    if (guardarAnaliticos(analiticos)) {
      res.status(201).json({
        success: true,
        message: 'Analítico creado exitosamente',
        data: nuevoAnalitico
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al guardar el analítico'
      });
    }
  } catch (error) {
    console.error('Error al crear analítico:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear el analítico'
    });
  }
});

/**
 * PUT /api/analiticos/:dni
 * Actualiza un analítico existente
 */
app.put('/api/analiticos/:dni', (req, res) => {
  try {
    const { dni } = req.params;
    const { apellido, nombre, estado, observaciones, nuevaObservacion, anioPedido, nroAnalitico, celular1, celular2, email, activo } = req.body;

    const analiticos = leerAnaliticos();
    const index = analiticos.findIndex(a => a.dni === dni);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: `No se encontró ningún analítico para el DNI ${dni}`
      });
    }

    // Actualizar campos
    if (apellido) analiticos[index].apellido = apellido.trim();
    if (nombre) analiticos[index].nombre = nombre.trim();
    if (estado) analiticos[index].estado = estado;

    // Manejar observaciones
    if (nuevaObservacion !== undefined) {
      analiticos[index] = agregarObservacion(
        analiticos[index],
        nuevaObservacion,
        'Sistema'
      );
    } else if (observaciones !== undefined) {
      analiticos[index].observaciones = observaciones;
    }

    if (anioPedido) analiticos[index].anioPedido = anioPedido;
    if (nroAnalitico !== undefined) analiticos[index].nroAnalitico = nroAnalitico;
    if (celular1 !== undefined) analiticos[index].celular1 = celular1;
    if (celular2 !== undefined) analiticos[index].celular2 = celular2;
    if (email !== undefined) analiticos[index].email = email;
    if (activo !== undefined) analiticos[index].activo = activo;
    analiticos[index].updatedAt = new Date().toISOString();

    if (guardarAnaliticos(analiticos)) {
      res.json({
        success: true,
        message: 'Analítico actualizado exitosamente',
        data: analiticos[index]
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al actualizar el analítico'
      });
    }
  } catch (error) {
    console.error('Error al actualizar analítico:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el analítico'
    });
  }
});

/**
 * DELETE /api/analiticos/:dni
 * Elimina un analítico
 */
app.delete('/api/analiticos/:dni', (req, res) => {
  try {
    const { dni } = req.params;

    const analiticos = leerAnaliticos();
    const index = analiticos.findIndex(a => a.dni === dni);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: `No se encontró ningún analítico para el DNI ${dni}`
      });
    }

    const eliminado = analiticos.splice(index, 1)[0];

    if (guardarAnaliticos(analiticos)) {
      res.json({
        success: true,
        message: 'Analítico eliminado exitosamente',
        data: eliminado
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al eliminar el analítico'
      });
    }
  } catch (error) {
    console.error('Error al eliminar analítico:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el analítico'
    });
  }
});

// ============================================
// RUTAS DE DOCUMENTOS
// ============================================

/**
 * POST /api/analiticos/:dni/documento/:tipo
 * Subir documento para un analítico
 */
app.post('/api/analiticos/:dni/documento/:tipo', upload.single('archivo'), (req, res) => {
  try {
    const { dni, tipo } = req.params;

    const tiposValidos = ['dni', 'partida', 'libroMatriz'];
    if (!tiposValidos.includes(tipo)) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de documento inválido'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No se recibió ningún archivo'
      });
    }

    const analiticos = leerAnaliticos();
    const index = analiticos.findIndex(a => a.dni === dni);

    if (index === -1) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        error: `No se encontró ningún analítico para el DNI ${dni}`
      });
    }

    // Eliminar archivo anterior si existe
    if (analiticos[index].documentos && analiticos[index].documentos[tipo]) {
      const archivoAnterior = path.join(UPLOADS_DIR, analiticos[index].documentos[tipo].filename);
      if (fs.existsSync(archivoAnterior)) {
        fs.unlinkSync(archivoAnterior);
      }
    }

    // Inicializar documentos si no existe
    if (!analiticos[index].documentos) {
      analiticos[index].documentos = {
        dni: null,
        partida: null,
        libroMatriz: null
      };
    }

    // Guardar información del documento
    analiticos[index].documentos[tipo] = {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      uploadedAt: new Date().toISOString()
    };

    analiticos[index].updatedAt = new Date().toISOString();

    if (guardarAnaliticos(analiticos)) {
      res.json({
        success: true,
        message: 'Documento subido exitosamente',
        data: analiticos[index].documentos[tipo]
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al guardar la información del documento'
      });
    }
  } catch (error) {
    console.error('Error al subir documento:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error al subir el documento'
    });
  }
});

/**
 * DELETE /api/analiticos/:dni/documento/:tipo
 * Eliminar documento de un analítico
 */
app.delete('/api/analiticos/:dni/documento/:tipo', (req, res) => {
  try {
    const { dni, tipo } = req.params;

    const tiposValidos = ['dni', 'partida', 'libroMatriz'];
    if (!tiposValidos.includes(tipo)) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de documento inválido'
      });
    }

    const analiticos = leerAnaliticos();
    const index = analiticos.findIndex(a => a.dni === dni);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: `No se encontró ningún analítico para el DNI ${dni}`
      });
    }

    if (!analiticos[index].documentos || !analiticos[index].documentos[tipo]) {
      return res.status(404).json({
        success: false,
        error: 'No existe documento para eliminar'
      });
    }

    // Eliminar archivo físico
    const archivoPath = path.join(UPLOADS_DIR, analiticos[index].documentos[tipo].filename);
    if (fs.existsSync(archivoPath)) {
      fs.unlinkSync(archivoPath);
    }

    // Eliminar referencia en BD
    analiticos[index].documentos[tipo] = null;
    analiticos[index].updatedAt = new Date().toISOString();

    if (guardarAnaliticos(analiticos)) {
      res.json({
        success: true,
        message: 'Documento eliminado exitosamente'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al eliminar el documento'
      });
    }
  } catch (error) {
    console.error('Error al eliminar documento:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el documento'
    });
  }
});

/**
 * GET /api/uploads/documentos/:filename
 * Servir archivo de documento
 */
app.get('/api/uploads/documentos/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(UPLOADS_DIR, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'Archivo no encontrado'
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    console.error('Error al servir archivo:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener el archivo'
    });
  }
});

// ============================================
// ENDPOINTS DE CONFIGURACIÓN
// ============================================

/**
 * GET /api/configuracion
 * Obtiene la configuración del sistema
 */
app.get('/api/configuracion', (req, res) => {
  try {
    const config = leerConfiguracion();

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error al obtener configuración:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener la configuración'
    });
  }
});

/**
 * POST /api/configuracion
 * Guarda la configuración del sistema
 */
app.post('/api/configuracion', (req, res) => {
  try {
    const config = req.body;

    if (!config || Object.keys(config).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No se recibió configuración para guardar'
      });
    }

    if (guardarConfiguracion(config)) {
      console.log('✅ Configuración guardada exitosamente');
      res.json({
        success: true,
        message: 'Configuración guardada exitosamente',
        data: config
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al escribir el archivo de configuración'
      });
    }
  } catch (error) {
    console.error('❌ Error al procesar configuración:', error.message);
    res.status(500).json({
      success: false,
      error: `Error interno del servidor: ${error.message}`
    });
  }
});

// ============================================
// ENDPOINTS DE USUARIOS (SIN AUTENTICACIÓN)
// ============================================

/**
 * GET /api/usuarios
 * Listar todos los usuarios
 */
app.get('/api/usuarios', (req, res) => {
  try {
    const usuarios = leerUsuarios();

    res.json({
      success: true,
      count: usuarios.length,
      data: usuarios
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener usuarios'
    });
  }
});

/**
 * GET /api/usuarios/:id
 * Obtener un usuario por ID
 */
app.get('/api/usuarios/:id', (req, res) => {
  try {
    const { id } = req.params;
    const usuarios = leerUsuarios();
    const usuario = usuarios.find(u => u.id === id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: usuario
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener usuario'
    });
  }
});

/**
 * POST /api/usuarios
 * Crear nuevo usuario
 */
app.post('/api/usuarios', (req, res) => {
  try {
    const { username, nombre, email, rol, escuelaId, escuelasAsignadas } = req.body;

    if (!username || !nombre || !rol) {
      return res.status(400).json({
        success: false,
        error: 'Username, nombre y rol son obligatorios'
      });
    }

    const usuarios = leerUsuarios();

    // Verificar que no exista el username
    if (usuarios.find(u => u.username === username)) {
      return res.status(409).json({
        success: false,
        error: 'Ya existe un usuario con ese username'
      });
    }

    const nuevoUsuario = {
      id: generarId(),
      username: username.trim(),
      nombre: nombre.trim(),
      email: email || '',
      rol: rol,
      escuelaId: escuelaId || null,
      escuelasAsignadas: escuelasAsignadas || [],
      activo: true,
      createdAt: new Date().toISOString()
    };

    usuarios.push(nuevoUsuario);

    if (guardarUsuarios(usuarios)) {
      res.status(201).json({
        success: true,
        message: 'Usuario creado exitosamente',
        data: nuevoUsuario
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al guardar el usuario'
      });
    }
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear el usuario'
    });
  }
});

/**
 * PUT /api/usuarios/:id
 * Actualizar usuario
 */
app.put('/api/usuarios/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, rol, escuelaId, escuelasAsignadas, activo } = req.body;

    const usuarios = leerUsuarios();
    const index = usuarios.findIndex(u => u.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    if (nombre) usuarios[index].nombre = nombre.trim();
    if (email !== undefined) usuarios[index].email = email;
    if (rol) usuarios[index].rol = rol;
    if (escuelaId !== undefined) usuarios[index].escuelaId = escuelaId;
    if (escuelasAsignadas !== undefined) usuarios[index].escuelasAsignadas = escuelasAsignadas;
    if (activo !== undefined) usuarios[index].activo = activo;
    usuarios[index].updatedAt = new Date().toISOString();

    if (guardarUsuarios(usuarios)) {
      res.json({
        success: true,
        message: 'Usuario actualizado exitosamente',
        data: usuarios[index]
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al actualizar el usuario'
      });
    }
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el usuario'
    });
  }
});

/**
 * DELETE /api/usuarios/:id
 * Eliminar usuario
 */
app.delete('/api/usuarios/:id', (req, res) => {
  try {
    const { id } = req.params;
    const usuarios = leerUsuarios();
    const index = usuarios.findIndex(u => u.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    const eliminado = usuarios.splice(index, 1)[0];

    if (guardarUsuarios(usuarios)) {
      res.json({
        success: true,
        message: 'Usuario eliminado exitosamente',
        data: eliminado
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al eliminar el usuario'
      });
    }
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el usuario'
    });
  }
});

// ============================================
// ENDPOINTS DE ESCUELAS (SIN AUTENTICACIÓN)
// ============================================

/**
 * GET /api/escuelas
 * Listar todas las escuelas
 */
app.get('/api/escuelas', (req, res) => {
  try {
    const escuelas = leerEscuelas();

    res.json({
      success: true,
      count: escuelas.length,
      data: escuelas
    });
  } catch (error) {
    console.error('Error al obtener escuelas:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener escuelas'
    });
  }
});

/**
 * GET /api/escuelas/:id
 * Obtener una escuela por ID
 */
app.get('/api/escuelas/:id', (req, res) => {
  try {
    const { id } = req.params;
    const escuelas = leerEscuelas();
    const escuela = escuelas.find(e => e.id === id);

    if (!escuela) {
      return res.status(404).json({
        success: false,
        error: 'Escuela no encontrada'
      });
    }

    res.json({
      success: true,
      data: escuela
    });
  } catch (error) {
    console.error('Error al obtener escuela:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener escuela'
    });
  }
});

/**
 * GET /api/escuelas/:id/usuarios
 * Obtener usuarios de una escuela
 */
app.get('/api/escuelas/:id/usuarios', (req, res) => {
  try {
    const { id } = req.params;
    const usuarios = leerUsuarios();
    const usuariosEscuela = usuarios.filter(u => u.escuelaId === id);

    res.json({
      success: true,
      count: usuariosEscuela.length,
      data: usuariosEscuela
    });
  } catch (error) {
    console.error('Error al obtener usuarios de escuela:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener usuarios'
    });
  }
});

/**
 * POST /api/escuelas
 * Crear nueva escuela
 */
app.post('/api/escuelas', (req, res) => {
  try {
    const { nombre, direccion, telefono, email } = req.body;

    if (!nombre) {
      return res.status(400).json({
        success: false,
        error: 'El nombre es obligatorio'
      });
    }

    const escuelas = leerEscuelas();

    const nuevaEscuela = {
      id: `esc_${Date.now()}`,
      nombre: nombre.trim(),
      direccion: direccion || '',
      telefono: telefono || '',
      email: email || '',
      activo: true,
      createdAt: new Date().toISOString()
    };

    escuelas.push(nuevaEscuela);

    if (guardarEscuelas(escuelas)) {
      res.status(201).json({
        success: true,
        message: 'Escuela creada exitosamente',
        data: nuevaEscuela
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al guardar la escuela'
      });
    }
  } catch (error) {
    console.error('Error al crear escuela:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear la escuela'
    });
  }
});

/**
 * PUT /api/escuelas/:id
 * Actualizar escuela
 */
app.put('/api/escuelas/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, direccion, telefono, email, activo } = req.body;

    const escuelas = leerEscuelas();
    const index = escuelas.findIndex(e => e.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Escuela no encontrada'
      });
    }

    if (nombre) escuelas[index].nombre = nombre.trim();
    if (direccion !== undefined) escuelas[index].direccion = direccion;
    if (telefono !== undefined) escuelas[index].telefono = telefono;
    if (email !== undefined) escuelas[index].email = email;
    if (activo !== undefined) escuelas[index].activo = activo;
    escuelas[index].updatedAt = new Date().toISOString();

    if (guardarEscuelas(escuelas)) {
      res.json({
        success: true,
        message: 'Escuela actualizada exitosamente',
        data: escuelas[index]
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al actualizar la escuela'
      });
    }
  } catch (error) {
    console.error('Error al actualizar escuela:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar la escuela'
    });
  }
});

/**
 * DELETE /api/escuelas/:id
 * Eliminar escuela
 */
app.delete('/api/escuelas/:id', (req, res) => {
  try {
    const { id } = req.params;
    const escuelas = leerEscuelas();
    const index = escuelas.findIndex(e => e.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Escuela no encontrada'
      });
    }

    const eliminada = escuelas.splice(index, 1)[0];

    if (guardarEscuelas(escuelas)) {
      res.json({
        success: true,
        message: 'Escuela eliminada exitosamente',
        data: eliminada
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al eliminar la escuela'
      });
    }
  } catch (error) {
    console.error('Error al eliminar escuela:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar la escuela'
    });
  }
});

// ============================================
// MANEJO DE ERRORES
// ============================================

// Ruta 404 - No encontrado
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint no encontrado'
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor'
  });
});

// ============================================
// INICIAR SERVIDOR
// ============================================
app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                                                                ║');
  console.log('║      🚀 VISOR DE ANALÍTICOS ESCOLARES - API REST 🚀          ║');
  console.log('║                                                                ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`📡 API disponible en: http://localhost:${PORT}`);
  console.log(`💾 Almacenamiento: Archivo JSON`);
  console.log(`📁 Archivo de datos: ${DATA_FILE}`);
  console.log('');
  console.log('📚 Endpoints disponibles:');
  console.log('  GET    /api/health              - Verificar estado');
  console.log('  GET    /api/analiticos          - Listar todos');
  console.log('  GET    /api/analiticos/:dni     - Buscar por DNI');
  console.log('  POST   /api/analiticos          - Crear nuevo');
  console.log('  PUT    /api/analiticos/:dni     - Actualizar');
  console.log('  DELETE /api/analiticos/:dni     - Eliminar');
  console.log('  GET    /api/configuracion       - Obtener configuración');
  console.log('  POST   /api/configuracion       - Guardar configuración');
  console.log('');
  console.log('✅ Servidor iniciado correctamente.');
  console.log('');
});

// Manejo de cierre graceful
process.on('SIGINT', () => {
  console.log('\n🔌 Cerrando servidor...');
  process.exit(0);
});
