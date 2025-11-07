# Plan: Flujo de Workflow Completo + Configuración Personalizada

**Fecha:** 06 de Noviembre de 2025
**Prioridad:** ALTA
**Complejidad:** ALTA

---

## 🎯 Objetivos

### 1. Configuración Personalizada por Usuario
Cada usuario (escuela/supervisor) debe poder configurar:
- ✅ Qué columnas mostrar en su dashboard
- ✅ Orden de las columnas
- ✅ Filtros predeterminados
- ✅ Vista compacta o detallada

### 2. Flujo de Trabajo Completo (Workflow)
Implementar el flujo real de un analítico escolar:

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUJO COMPLETO DEL ANALÍTICO                 │
└─────────────────────────────────────────────────────────────────┘

1. PEDIDO (Escuela)
   └─> El estudiante solicita el analítico
   └─> Estado: "pedido"

2. CONFECCIÓN (Escuela)
   └─> La escuela confecciona el analítico
   └─> Carga datos, documentación, etc.
   └─> Estado: "confeccion"

3. ENVÍO A REVISIÓN (Escuela → Supervisión)
   └─> La escuela envía para primera revisión
   └─> Estado: "revision_pendiente"

4. PRIMERA REVISIÓN (Supervisión)

   A) SI HAY ERRORES:
      └─> RECHAZA con observaciones
      └─> Estado: "rechazado"
      └─> VUELVE AL PASO 2 (Confección)
      └─> La escuela corrige y reenvía

   B) SI ESTÁ TODO BIEN:
      └─> APRUEBA
      └─> Estado: "aprobado_revision"
      └─> Pasa al siguiente paso

5. ENVÍO A ESCUELA (Supervisión → Escuela)
   └─> Supervisión devuelve aprobado
   └─> Estado: "en_escuela"
   └─> La escuela prepara para firma

6. ENVÍO A FIRMA (Escuela → Supervisión)
   └─> La escuela envía para firma final
   └─> Estado: "firma_pendiente"

7. FIRMA (Supervisión)
   └─> Supervisión firma el analítico
   └─> Estado: "firmado"

8. CUSTODIA Y ENTREGA (Supervisión → Escuela)
   └─> Vuelve a escuela para custodia
   └─> Estado: "custodia"
   └─> La escuela espera al estudiante

9. ENTREGA FINAL (Escuela)
   └─> Se entrega al estudiante
   └─> Estado: "entregado"
   └─> FIN DEL PROCESO
```

---

## 📊 Cambios en el Modelo de Datos

### Analíticos (analiticos.json)

**CAMPOS ACTUALES:**
```json
{
  "estado": "pendiente | listo | entregado",
  "estadoSupervision": "pendiente | aprobado | rechazado",
  "supervisadoPor": "usr_123",
  "fechaSupervision": "2025-11-06...",
  "requiereCorreccion": false
}
```

**NUEVOS CAMPOS:**
```json
{
  // FLUJO NUEVO
  "estadoWorkflow": "pedido | confeccion | revision_pendiente | rechazado | aprobado_revision | en_escuela | firma_pendiente | firmado | custodia | entregado",

  // HISTORIAL DE ESTADOS
  "historialWorkflow": [
    {
      "estado": "pedido",
      "fecha": "2025-11-06T10:00:00",
      "usuario": "usr_escuela_123",
      "usuarioNombre": "Escuela Civit",
      "observacion": "Solicitud inicial del estudiante"
    },
    {
      "estado": "confeccion",
      "fecha": "2025-11-06T10:30:00",
      "usuario": "usr_escuela_123",
      "usuarioNombre": "Escuela Civit",
      "observacion": "Iniciando confección del analítico"
    },
    // ... más estados
  ],

  // FIRMA
  "fechaFirma": "2025-11-06T15:00:00",
  "firmadoPor": "usr_supervisor_123",
  "firmadoPorNombre": "Supervisor General",

  // REVISIONES
  "revisionesRealizadas": 2, // Contador de revisiones
  "ultimaRevision": {
    "fecha": "2025-11-06T14:00:00",
    "resultado": "aprobado",
    "observacion": "Todo correcto"
  },

  // MANTENER COMPATIBILIDAD
  "estado": "listo", // DEPRECADO pero mantener por compatibilidad
  "estadoSupervision": "aprobado" // DEPRECADO pero mantener
}
```

### Usuarios (usuarios.json)

**NUEVO CAMPO:**
```json
{
  // Configuración personalizada del dashboard
  "configuracionDashboard": {
    "columnasVisibles": ["dni", "apellido", "nombre", "estado", "supervision", "fecha"],
    "ordenColumnas": ["dni", "apellido", "nombre", "estado", "supervision", "fecha"],
    "columnasOcultas": ["celular1", "celular2", "email"],
    "vistaCompacta": false,
    "filtrosPredeterminados": {
      "estado": "",
      "supervision": "",
      "anio": "2025"
    },
    "tamañoPagina": 50
  }
}
```

---

## 🏗️ Arquitectura de la Solución

### PARTE 1: Configuración Personalizada

#### Backend
```javascript
// Nuevos endpoints
GET    /api/usuarios/:id/configuracion
PUT    /api/usuarios/:id/configuracion
POST   /api/usuarios/:id/configuracion/reset  // Resetear a default

// Middleware
function validarConfiguracion(req, res, next) {
  // Validar que las columnas existen
  // Validar estructura de configuración
}
```

#### Frontend
```javascript
// Nuevo modal en dashboard
function abrirModalConfiguracion() {
  // Mostrar modal con checkboxes de columnas
  // Drag & drop para reordenar
  // Guardar configuración
}

// Aplicar configuración al cargar
async function aplicarConfiguracionUsuario() {
  const config = await obtenerConfiguracion();
  renderizarTablaConConfiguracion(config);
}
```

---

### PARTE 2: Flujo de Workflow

#### Backend - Estados y Transiciones

**Estados Permitidos:**
```javascript
const ESTADOS_WORKFLOW = {
  PEDIDO: 'pedido',
  CONFECCION: 'confeccion',
  REVISION_PENDIENTE: 'revision_pendiente',
  RECHAZADO: 'rechazado',
  APROBADO_REVISION: 'aprobado_revision',
  EN_ESCUELA: 'en_escuela',
  FIRMA_PENDIENTE: 'firma_pendiente',
  FIRMADO: 'firmado',
  CUSTODIA: 'custodia',
  ENTREGADO: 'entregado'
};
```

**Transiciones Válidas:**
```javascript
const TRANSICIONES = {
  'pedido': ['confeccion'],
  'confeccion': ['revision_pendiente'],
  'revision_pendiente': ['rechazado', 'aprobado_revision'],
  'rechazado': ['confeccion'],  // Vuelve a confección
  'aprobado_revision': ['en_escuela'],
  'en_escuela': ['firma_pendiente'],
  'firma_pendiente': ['firmado', 'rechazado'],  // Puede rechazarse en firma
  'firmado': ['custodia'],
  'custodia': ['entregado'],
  'entregado': []  // Estado final
};
```

**Permisos por Rol:**
```javascript
const PERMISOS_TRANSICION = {
  'pedido -> confeccion': ['escuela'],
  'confeccion -> revision_pendiente': ['escuela'],
  'revision_pendiente -> rechazado': ['supervision'],
  'revision_pendiente -> aprobado_revision': ['supervision'],
  'rechazado -> confeccion': ['escuela'],
  'aprobado_revision -> en_escuela': ['supervision'],
  'en_escuela -> firma_pendiente': ['escuela'],
  'firma_pendiente -> firmado': ['supervision'],
  'firma_pendiente -> rechazado': ['supervision'],
  'firmado -> custodia': ['supervision'],
  'custodia -> entregado': ['escuela'],
};
```

#### Backend - Nuevos Endpoints

```javascript
// Cambiar estado en el workflow
POST /api/analiticos/:dni/workflow/transicion
Body: {
  nuevoEstado: 'revision_pendiente',
  observacion: 'Enviando para primera revisión'
}

// Obtener historial de workflow
GET /api/analiticos/:dni/workflow/historial

// Obtener analíticos por estado de workflow
GET /api/analiticos/workflow/:estado
// Ejemplo: GET /api/analiticos/workflow/revision_pendiente

// Estadísticas de workflow
GET /api/supervision/estadisticas-workflow
Response: {
  revision_pendiente: 5,
  firma_pendiente: 3,
  rechazados: 2,
  ...
}
```

#### Frontend - Visualización del Workflow

**Componente Timeline Visual:**
```html
<!-- Timeline del workflow -->
<div class="workflow-timeline">
  <div class="workflow-step completed">
    <div class="step-icon">✓</div>
    <div class="step-label">Pedido</div>
    <div class="step-date">06/11/2025 10:00</div>
  </div>

  <div class="workflow-step completed">
    <div class="step-icon">✓</div>
    <div class="step-label">Confección</div>
    <div class="step-date">06/11/2025 11:00</div>
  </div>

  <div class="workflow-step active">
    <div class="step-icon">⏳</div>
    <div class="step-label">Revisión Pendiente</div>
    <div class="step-date">06/11/2025 12:00</div>
  </div>

  <div class="workflow-step pending">
    <div class="step-icon">○</div>
    <div class="step-label">Aprobación</div>
    <div class="step-date">-</div>
  </div>

  <!-- ... más pasos -->
</div>
```

**CSS para Timeline:**
```css
.workflow-timeline {
  display: flex;
  justify-content: space-between;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  margin: 20px 0;
}

.workflow-step {
  text-align: center;
  position: relative;
  flex: 1;
}

.workflow-step::after {
  content: '';
  position: absolute;
  top: 20px;
  left: 50%;
  width: 100%;
  height: 2px;
  background: #dee2e6;
}

.workflow-step.completed::after {
  background: #28a745;
}

.workflow-step.active::after {
  background: linear-gradient(to right, #28a745 50%, #dee2e6 50%);
}

.step-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: white;
  border: 2px solid #dee2e6;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 10px;
  font-size: 18px;
  position: relative;
  z-index: 1;
}

.workflow-step.completed .step-icon {
  background: #28a745;
  color: white;
  border-color: #28a745;
}

.workflow-step.active .step-icon {
  background: #ffc107;
  color: white;
  border-color: #ffc107;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}
```

---

## 📝 Implementación por Fases

### FASE 3: Configuración Personalizada (Estimado: 2-3 horas)

**Backend:**
1. Agregar campo `configuracionDashboard` a usuarios
2. Crear endpoints de configuración
3. Agregar configuración default
4. Migración de usuarios existentes

**Frontend:**
1. Crear modal de configuración en dashboard
2. Checkboxes para mostrar/ocultar columnas
3. Drag & drop para reordenar (opcional)
4. Botón "Restaurar por defecto"
5. Aplicar configuración al cargar tabla
6. Guardar configuración en backend

---

### FASE 4: Workflow Completo (Estimado: 4-5 horas)

**Backend:**
1. Agregar campos de workflow a analíticos
2. Implementar validación de transiciones
3. Crear endpoints de workflow
4. Migración de datos existentes
5. Actualizar endpoints existentes

**Frontend:**
1. Crear componente Timeline visual
2. Botones de acción según estado actual
3. Modal de transición con observación
4. Actualizar dashboard con nuevos estados
5. Filtros por estado de workflow
6. Estadísticas de workflow

---

## 🎨 Mockup del Timeline Visual

```
┌────────────────────────────────────────────────────────────────────┐
│  RECORRIDO DEL ANALÍTICO - DNI 12345678                           │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│   ✓ ─────── ✓ ─────── ⏳ ─────── ○ ─────── ○ ─────── ○          │
│  Pedido   Confec.  Revisión  Aprobado  Firma   Entrega           │
│  06/11     06/11    06/11       -        -        -               │
│  10:00     11:00    12:00                                          │
│                                                                    │
│  Estado Actual: En Revisión por Supervisor                        │
│  Supervisor Asignado: Supervisor General                          │
│                                                                    │
│  [ ✅ Aprobar ]  [ ❌ Rechazar ]                                  │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│  HISTORIAL DE MOVIMIENTOS                                         │
├────────────────────────────────────────────────────────────────────┤
│  📝 06/11/2025 12:00 - Enviado a Revisión                         │
│     Por: Escuela Civit                                             │
│     Observación: "Documentación completa adjunta"                  │
│                                                                    │
│  ✏️ 06/11/2025 11:00 - Confección Completada                      │
│     Por: Escuela Civit                                             │
│     Observación: "Analítico confeccionado"                         │
│                                                                    │
│  📋 06/11/2025 10:00 - Pedido Inicial                             │
│     Por: Escuela Civit                                             │
│     Observación: "Solicitud de analítico del estudiante"          │
└────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Estadísticas del Dashboard

### Dashboard Supervisor - Con Workflow

```
┌──────────────────────────────────────────────────────────────┐
│  ESTADÍSTICAS DE SUPERVISIÓN                                 │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ⏳ En Revisión          📝 Pendientes Firma                │
│     5 analíticos            3 analíticos                     │
│                                                              │
│  ✅ Aprobados           ❌ Rechazados                        │
│     12 analíticos           2 analíticos                     │
│                                                              │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│  ANALÍTICOS EN REVISIÓN                                      │
├──────────────────────────────────────────────────────────────┤
│  DNI       | Nombre          | Estado           | Acción    │
│  12345678  | Pérez, Juan     | Revisión Pend.  | [Ver]     │
│  87654321  | Gómez, María    | Firma Pend.     | [Firmar]  │
└──────────────────────────────────────────────────────────────┘
```

---

## 🔄 Migración de Datos

### Script de Migración

```javascript
// backend/scripts/migrar-workflow.js

async function migrarAWorkflow() {
  // Leer analíticos actuales
  const analiticos = leerJSON(ANALITICOS_PATH);

  analiticos.forEach(analitico => {
    // Mapear estado antiguo a workflow nuevo
    let estadoWorkflow;

    switch(analitico.estado) {
      case 'pendiente':
        estadoWorkflow = 'confeccion';
        break;
      case 'listo':
        if (analitico.estadoSupervision === 'pendiente') {
          estadoWorkflow = 'revision_pendiente';
        } else if (analitico.estadoSupervision === 'aprobado') {
          estadoWorkflow = 'firmado';
        } else if (analitico.estadoSupervision === 'rechazado') {
          estadoWorkflow = 'rechazado';
        } else {
          estadoWorkflow = 'en_escuela';
        }
        break;
      case 'entregado':
        estadoWorkflow = 'entregado';
        break;
      default:
        estadoWorkflow = 'pedido';
    }

    // Agregar nuevo campo
    analitico.estadoWorkflow = estadoWorkflow;

    // Crear historial basado en datos existentes
    analitico.historialWorkflow = [{
      estado: estadoWorkflow,
      fecha: analitico.updatedAt || analitico.createdAt,
      usuario: 'sistema',
      usuarioNombre: 'Sistema',
      observacion: 'Migración automática de datos'
    }];

    // Campos nuevos
    analitico.revisionesRealizadas = 0;
    analitico.fechaFirma = null;
    analitico.firmadoPor = null;
  });

  guardarJSON(ANALITICOS_PATH, analiticos);
}
```

---

## ⚠️ Consideraciones Importantes

### Retrocompatibilidad
- Mantener campos `estado` y `estadoSupervision` por si hay código que los usa
- Ir migrando gradualmente al nuevo campo `estadoWorkflow`
- Documentar la migración

### Permisos y Seguridad
- Validar que el usuario tenga permiso para la transición
- Validar que la transición sea válida según el estado actual
- Registrar quién hizo cada cambio de estado

### Performance
- Historial de workflow puede crecer mucho
- Considerar limitar a últimos 50 movimientos
- Indexar por estado para búsquedas rápidas

### UX/UI
- Timeline debe ser responsive
- Mostrar claramente qué acción puede hacer el usuario
- Desabilitar botones de acciones no permitidas
- Mensajes claros en cada transición

---

## 🎯 Prioridad de Implementación

1. **ALTA - Configuración Personalizada (Fase 3)**
   - Más fácil de implementar
   - Impacto inmediato en usabilidad
   - No rompe funcionalidad existente

2. **ALTA - Workflow Completo (Fase 4)**
   - Más complejo
   - Requiere migración cuidadosa
   - Gran impacto en el proceso

---

## ✅ Checklist de Implementación

### Fase 3 - Configuración
- [ ] Backend: Agregar campo configuracionDashboard
- [ ] Backend: Endpoints de configuración
- [ ] Backend: Configuración default
- [ ] Frontend: Modal de configuración
- [ ] Frontend: Checkboxes de columnas
- [ ] Frontend: Aplicar configuración
- [ ] Frontend: Guardar configuración
- [ ] Testing: Probar todas las combinaciones

### Fase 4 - Workflow
- [ ] Backend: Agregar campos workflow
- [ ] Backend: Validación de transiciones
- [ ] Backend: Endpoints workflow
- [ ] Backend: Migración de datos
- [ ] Frontend: Componente Timeline
- [ ] Frontend: Botones de transición
- [ ] Frontend: Modal de transición
- [ ] Frontend: Actualizar dashboards
- [ ] Frontend: Filtros por workflow
- [ ] Testing: Probar flujo completo

---

**Documento creado:** 06/11/2025
**Estado:** PLANIFICACIÓN COMPLETA
**Siguiente paso:** Implementar Fase 3 (Configuración Personalizada)
