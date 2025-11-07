# 📋 Plan de Implementación: Rol SUPERVISIÓN

**Fecha:** 06 de Noviembre de 2025
**Estado:** 📝 PLANIFICACIÓN
**Prioridad:** 🔴 ALTA

---

## 📌 Resumen Ejecutivo

Se requiere implementar un nuevo rol **"SUPERVISIÓN"** que actúe como intermediario entre **CONTROL** (administrador total) y **ESCUELA** (usuario de escuela individual).

### 🎯 Características Principales

- ✅ Supervisa analíticos de múltiples escuelas asignadas
- ✅ Da visto de aprobación o solicita correcciones
- ✅ Puede ver y editar documentación de sus escuelas
- ✅ Tiene asignadas N escuelas a cargo (configurable)
- ✅ Puede agregar observaciones de supervisión
- ✅ NO tiene acceso a escuelas no asignadas

---

## 🏗️ PARTE 1: MODELO DE DATOS

### 1.1 Estructura Actual

```json
// Usuario CONTROL
{
  "id": "usr_001",
  "username": "admin",
  "rol": "control",
  "escuelaId": null  // Acceso a TODAS
}

// Usuario ESCUELA
{
  "id": "usr_002",
  "username": "escuela",
  "rol": "escuela",
  "escuelaId": "esc_001"  // Acceso a UNA sola
}
```

### 1.2 Nuevo Usuario SUPERVISIÓN

```json
{
  "id": "usr_003",
  "username": "supervisor1",
  "password": "$2b$10$...",
  "rol": "supervision",
  "nombre": "Juan Pérez - Supervisor Técnico",
  "email": "supervisor1@sistema.com",
  "activo": true,
  "escuelaId": null,  // NULL porque tiene MÚLTIPLES escuelas

  // NUEVO CAMPO: Array de IDs de escuelas asignadas
  "escuelasAsignadas": [
    "esc_001",
    "esc_002",
    "esc_015",
    "esc_023"
  ],

  // NUEVO CAMPO: Áreas de supervisión (opcional)
  "areaSupervision": "Secundario Técnico",

  "createdAt": "2025-11-06T18:00:00.000Z",
  "lastLogin": null
}
```

### 1.3 Cambios en Analíticos

```json
{
  "id": "anal_001",
  "dni": "12345678",
  "estado": "pendiente",
  "observaciones": [...],

  // NUEVOS CAMPOS para control de supervisión
  "estadoSupervision": "pendiente",  // pendiente | revisado | aprobado | rechazado
  "supervisadoPor": null,  // ID del supervisor que revisó
  "fechaSupervision": null,  // Fecha de última supervisión
  "requiereCorreccion": false,  // true si el supervisor pidió cambios

  // Mantener campos existentes
  "escuelaId": "esc_001",
  "createdAt": "...",
  "updatedAt": "..."
}
```

### 1.4 Tabla de Relación (OPCIONAL - Futura)

Si el sistema crece mucho, podríamos crear un archivo separado:

```json
// backend/data/supervisor-escuelas.json
[
  {
    "supervisorId": "usr_003",
    "escuelaId": "esc_001",
    "asignadoDesde": "2025-11-06T18:00:00.000Z",
    "activo": true
  },
  {
    "supervisorId": "usr_003",
    "escuelaId": "esc_002",
    "asignadoDesde": "2025-11-06T18:00:00.000Z",
    "activo": true
  }
]
```

---

## 🔐 PARTE 2: PERMISOS Y ROLES

### 2.1 Matriz de Permisos

| Acción | CONTROL | SUPERVISIÓN | ESCUELA |
|--------|---------|-------------|---------|
| Ver todos los analíticos | ✅ | ❌ | ❌ |
| Ver analíticos de sus escuelas | ✅ | ✅ | ✅ (solo 1) |
| Crear analítico | ✅ | ✅ | ✅ |
| Editar analítico | ✅ | ✅ | ✅ |
| Eliminar analítico | ✅ | ✅ | ❌ |
| Ver documentos | ✅ | ✅ | ✅ |
| Subir documentos | ✅ | ✅ | ✅ |
| Eliminar documentos | ✅ | ✅ | ❌ |
| **Aprobar/Rechazar analítico** | ✅ | ✅ | ❌ |
| **Marcar requiere corrección** | ✅ | ✅ | ❌ |
| Gestionar usuarios | ✅ | ❌ | ❌ |
| Gestionar escuelas | ✅ | ❌ | ❌ |
| **Asignar escuelas a supervisores** | ✅ | ❌ | ❌ |
| Ver estadísticas generales | ✅ | ✅ (solo sus escuelas) | ✅ (solo su escuela) |

### 2.2 Jerarquía de Roles

```
┌─────────────────────────────────────────────┐
│              CONTROL                        │
│   (Acceso TOTAL - Todas las escuelas)      │
└───────────────┬─────────────────────────────┘
                │
        ┌───────┴────────┐
        │                │
┌───────▼──────┐  ┌──────▼─────────┐
│ SUPERVISIÓN  │  │  SUPERVISIÓN   │
│ Supervisor 1 │  │  Supervisor 2  │
│ Escuelas:    │  │  Escuelas:     │
│ - esc_001    │  │  - esc_005     │
│ - esc_002    │  │  - esc_006     │
│ - esc_003    │  │  - esc_007     │
└──────┬───────┘  └────────┬───────┘
       │                   │
   ┌───┴────┬────┐     ┌───┴────┬────┐
   │        │    │     │        │    │
┌──▼──┐ ┌──▼─┐ ┌▼──┐ ┌▼──┐  ┌──▼─┐ ┌▼──┐
│ESC_1│ │ESC2│ │E3 │ │E5 │  │ESC6│ │E7 │
└─────┘ └────┘ └───┘ └───┘  └────┘ └───┘
```

### 2.3 Middleware de Autenticación

#### Crear nuevo middleware: `requiereSupervision`

```javascript
// backend/middleware/authMiddleware.js

/**
 * Middleware: Permite acceso a CONTROL y SUPERVISIÓN
 */
function supervisionOControl(req, res, next) {
  if (!req.usuario) {
    return res.status(401).json({
      success: false,
      error: 'No autenticado'
    });
  }

  if (req.usuario.rol === 'control' || req.usuario.rol === 'supervision') {
    return next();
  }

  return res.status(403).json({
    success: false,
    error: 'Acceso denegado. Se requiere rol SUPERVISIÓN o CONTROL.'
  });
}

/**
 * Middleware: Verifica que el supervisor tenga acceso a la escuela
 */
function verificarAccesoSupervision(req, res, next) {
  // Si es CONTROL, tiene acceso a todo
  if (req.usuario.rol === 'control') {
    return next();
  }

  // Si es SUPERVISION, verificar que la escuela esté en su lista
  if (req.usuario.rol === 'supervision') {
    const escuelaId = req.params.escuelaId || req.body.escuelaId;

    if (!escuelaId) {
      return res.status(400).json({
        success: false,
        error: 'No se especificó escuelaId'
      });
    }

    if (!req.usuario.escuelasAsignadas || !req.usuario.escuelasAsignadas.includes(escuelaId)) {
      return res.status(403).json({
        success: false,
        error: 'No tiene permiso para acceder a esta escuela'
      });
    }

    return next();
  }

  return res.status(403).json({
    success: false,
    error: 'Acceso denegado'
  });
}
```

---

## 🔧 PARTE 3: BACKEND - ENDPOINTS

### 3.1 Nuevos Endpoints de Supervisión

#### **POST /api/analiticos/:dni/supervision/aprobar**
Aprobar un analítico

```javascript
app.post('/api/analiticos/:dni/supervision/aprobar',
  autenticado,
  supervisionOControl,
  async (req, res) => {
    // Lógica de aprobación
    // - Cambiar estadoSupervision a "aprobado"
    // - Registrar supervisadoPor
    // - Agregar observación de aprobación
  }
);
```

#### **POST /api/analiticos/:dni/supervision/rechazar**
Rechazar un analítico y solicitar correcciones

```javascript
app.post('/api/analiticos/:dni/supervision/rechazar',
  autenticado,
  supervisionOControl,
  async (req, res) => {
    // Lógica de rechazo
    // - Cambiar estadoSupervision a "rechazado"
    // - Marcar requiereCorreccion = true
    // - Agregar observación con motivo del rechazo
  }
);
```

#### **GET /api/supervision/mis-escuelas**
Obtener escuelas asignadas al supervisor

```javascript
app.get('/api/supervision/mis-escuelas',
  autenticado,
  requiereRol('supervision'),
  (req, res) => {
    // Retornar escuelas del array escuelasAsignadas
  }
);
```

#### **GET /api/supervision/analiticos-pendientes**
Analíticos pendientes de supervisión

```javascript
app.get('/api/supervision/analiticos-pendientes',
  autenticado,
  supervisionOControl,
  (req, res) => {
    // Retornar analíticos con estadoSupervision = "pendiente"
    // Solo de las escuelas asignadas
  }
);
```

#### **GET /api/supervision/estadisticas**
Estadísticas del supervisor

```javascript
app.get('/api/supervision/estadisticas',
  autenticado,
  requiereRol('supervision'),
  (req, res) => {
    // Retornar:
    // - Total de escuelas asignadas
    // - Total de analíticos en sus escuelas
    // - Pendientes de supervisión
    // - Aprobados
    // - Rechazados
  }
);
```

### 3.2 Endpoints Modificados

#### **GET /api/analiticos**
Modificar para incluir filtro por supervisor

```javascript
app.get('/api/analiticos', autenticado, (req, res) => {
  let analiticos = leerAnaliticos();

  if (req.usuario.rol === 'escuela') {
    analiticos = analiticos.filter(a => a.escuelaId === req.usuario.escuelaId);
  }

  // NUEVO: Filtrar por supervisión
  else if (req.usuario.rol === 'supervision') {
    analiticos = analiticos.filter(a =>
      req.usuario.escuelasAsignadas.includes(a.escuelaId)
    );
  }

  // CONTROL ve todos

  res.json({ success: true, data: analiticos });
});
```

---

## 🎨 PARTE 4: INTERFAZ DE USUARIO

### 4.1 Dashboard del Supervisor

Crear: `frontend/public/admin/dashboard-supervision.html`

#### Layout:

```
┌─────────────────────────────────────────────────────────────┐
│  🏫 Panel de Supervisión - Juan Pérez                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📊 ESTADÍSTICAS                                            │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐│
│  │ 🏫 Escuelas │ 📋 Total    │ ⏳ Pendientes│ ✅ Aprobados││
│  │     4       │    156      │      23      │     120     ││
│  └─────────────┴─────────────┴─────────────┴─────────────┘│
│                                                             │
│  🔍 FILTROS                                                 │
│  [▼ Todas mis escuelas] [▼ Todos los estados]              │
│  [🔍 Buscar DNI o Apellido...]                              │
│                                                             │
│  📋 ANALÍTICOS PENDIENTES DE SUPERVISIÓN (23)               │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ DNI      │ Nombre        │ Escuela   │ Estado │ Acción││
│  ├───────────────────────────────────────────────────────┤ │
│  │12345678 │ García, María │ ESC_001   │ Listo  │[👁️][✅]││
│  │87654321 │ Pérez, Juan   │ ESC_002   │ Listo  │[👁️][✅]││
│  │11223344 │ López, Ana    │ ESC_001   │ Listo  │[👁️][✅]││
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  📊 ANALÍTICOS POR ESCUELA                                  │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Escuela              │ Total │ Pend. │ Aprobados │ %  ││
│  ├───────────────────────────────────────────────────────┤ │
│  │ ESC_001 - Civit      │  45   │  8    │   35      │78% ││
│  │ ESC_002 - San Martín │  38   │  6    │   30      │79% ││
│  │ ESC_003 - Belgrano   │  41   │  5    │   33      │80% ││
│  │ ESC_015 - Sarmiento  │  32   │  4    │   22      │69% ││
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Modal de Supervisión

Cuando el supervisor hace clic en 👁️ (ver analítico):

```
╔═══════════════════════════════════════════════════════════════╗
║  📄 Supervisar Analítico                                      ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║  👤 DATOS DEL ALUMNO                                          ║
║  DNI: 12345678                                                ║
║  Nombre: García, María                                        ║
║  Escuela: ESC_001 - Arq. Manuel Victor Civit                 ║
║                                                               ║
║  📊 ESTADO ACTUAL                                             ║
║  Estado: Listo para retirar                                   ║
║  Supervisión: ⏳ Pendiente                                    ║
║                                                               ║
║  📝 HISTORIAL DE OBSERVACIONES                                ║
║  ┌─────────────────────────────────────────────────────────┐ ║
║  │ Usuario Escuela - 05/11/2025 10:30                       │ ║
║  │ "Documentación completa, analítico listo"                │ ║
║  └─────────────────────────────────────────────────────────┘ ║
║                                                               ║
║  📎 DOCUMENTOS ADJUNTOS                                       ║
║  [📄 DNI]  [📄 Partida]  [📄 Libro Matriz]                   ║
║                                                               ║
║  ✍️ ACCIÓN DE SUPERVISIÓN                                     ║
║  [ ] ✅ Aprobar analítico                                     ║
║  [ ] ❌ Rechazar y solicitar correcciones                     ║
║                                                               ║
║  📝 Observación de supervisión:                               ║
║  ┌─────────────────────────────────────────────────────────┐ ║
║  │                                                           │ ║
║  │ [Escribir observación...]                                 │ ║
║  │                                                           │ ║
║  └─────────────────────────────────────────────────────────┘ ║
║                                                               ║
║  [Cancelar]                            [💾 Guardar Supervisión]║
╚═══════════════════════════════════════════════════════════════╝
```

### 4.3 Dashboard para Usuario ESCUELA (Modificado)

Agregar indicador de supervisión:

```
Estado del Analítico:
[✅ Listo]
[⏳ Pendiente de supervisión]

Estado del Analítico:
[✅ Listo]
[✅ Aprobado por supervisión]

Estado del Analítico:
[❌ Requiere corrección]
[📝 Ver observaciones del supervisor]
```

### 4.4 Gestión de Supervisores (Solo CONTROL)

Crear: `frontend/public/admin/supervisores.html`

```
┌─────────────────────────────────────────────────────────────┐
│  👥 Gestión de Supervisores                                 │
├─────────────────────────────────────────────────────────────┤
│  [➕ Nuevo Supervisor]                                       │
│                                                             │
│  SUPERVISORES ACTIVOS (3)                                   │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Nombre              │ Escuelas │ Analíticos │ Acciones││
│  ├───────────────────────────────────────────────────────┤ │
│  │ Juan Pérez          │    4     │    156     │[✏️][🗑️]││
│  │ María González      │    3     │    98      │[✏️][🗑️]││
│  │ Carlos Rodríguez    │    5     │    203     │[✏️][🗑️]││
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

Modal al hacer clic en ✏️:
╔═══════════════════════════════════════════════════════════════╗
║  ✏️ Editar Supervisor - Juan Pérez                           ║
╠═══════════════════════════════════════════════════════════════╣
║  Nombre: [Juan Pérez                           ]             ║
║  Email:  [supervisor1@sistema.com              ]             ║
║  Usuario:[supervisor1                          ]             ║
║                                                               ║
║  📋 ESCUELAS ASIGNADAS                                        ║
║  ┌─────────────────────────────────────────────────────────┐ ║
║  │ [✓] ESC_001 - Arq. Manuel Victor Civit                  │ ║
║  │ [✓] ESC_002 - San Martín                                │ ║
║  │ [ ] ESC_003 - Belgrano                                  │ ║
║  │ [✓] ESC_015 - Sarmiento                                 │ ║
║  │ [ ] ESC_020 - Moreno                                    │ ║
║  │ [Mostrar más...]                                         │ ║
║  └─────────────────────────────────────────────────────────┘ ║
║                                                               ║
║  [Cancelar]                                  [💾 Guardar]     ║
╚═══════════════════════════════════════════════════════════════╝
```

---

## 🔄 PARTE 5: FLUJO DE TRABAJO

### 5.1 Flujo Completo del Analítico con Supervisión

```
┌─────────────────────────────────────────────────────────────┐
│  ETAPA 1: SOLICITUD INICIAL                                 │
│  • Usuario solicita desde visor público                     │
│  • Estado: "pendiente"                                      │
│  • Estado Supervisión: null                                 │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│  ETAPA 2: USUARIO ESCUELA PROCESA                           │
│  • Usuario ESCUELA carga documentación                      │
│  • Usuario ESCUELA cambia estado a "listo"                  │
│  • Estado: "listo"                                          │
│  • Estado Supervisión: "pendiente"  ← SE ACTIVA AQUÍ       │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│  ETAPA 3: SUPERVISIÓN REVISA                                │
│  • Aparece en dashboard del SUPERVISOR                      │
│  • Supervisor revisa documentación y datos                  │
│  • Supervisor tiene 2 opciones:                             │
│    - [A] APROBAR → Continúa a Etapa 4A                     │
│    - [B] RECHAZAR → Continúa a Etapa 4B                    │
└───────────┬────────────────────────────┬────────────────────┘
            │                            │
     ┌──────▼──────┐            ┌────────▼────────┐
     │  ETAPA 4A   │            │   ETAPA 4B      │
     │  APROBADO   │            │   RECHAZADO     │
     └──────┬──────┘            └────────┬────────┘
            │                            │
┌───────────▼────────────────────────────▼────────────────────┐
│  ETAPA 4A: ANALÍTICO APROBADO                               │
│  • Estado Supervisión: "aprobado"                           │
│  • supervisadoPor: usr_003                                  │
│  • fechaSupervision: 06/11/2025 18:30                      │
│  • Observación: "Aprobado por Juan Pérez"                   │
│  • El analítico queda disponible para entrega               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  ETAPA 4B: REQUIERE CORRECCIÓN                              │
│  • Estado Supervisión: "rechazado"                          │
│  • requiereCorreccion: true                                 │
│  • Observación: "Falta documento X, corregir campo Y"       │
│  • Usuario ESCUELA ve notificación                          │
│  • Vuelve a ETAPA 2 para correcciones                       │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Estados del Analítico

#### Campo: `estado` (proceso normal)
- `pendiente` - Esperando procesamiento
- `listo` - Preparado (gatilla supervisión)
- `entregado` - Ya fue entregado al alumno

#### Campo: `estadoSupervision` (NUEVO)
- `null` - No requiere supervisión aún
- `pendiente` - Esperando revisión del supervisor
- `revisado` - Supervisor lo revisó pero aún no decidió
- `aprobado` - Supervisor aprobó
- `rechazado` - Supervisor rechazó (requiere corrección)

---

## 📊 PARTE 6: ESTADÍSTICAS Y REPORTES

### 6.1 Dashboard de Estadísticas para Supervisor

```javascript
// Métricas que debe ver el supervisor

const estadisticas = {
  // Escuelas asignadas
  totalEscuelas: 4,
  escuelasActivas: 4,

  // Analíticos
  totalAnaliticos: 156,
  analiticosPendientes: 23,
  analiticosAprobados: 120,
  analiticosRechazados: 13,

  // Tasas
  tasaAprobacion: "90.2%",
  tasaRechazo: "9.8%",
  tiempoPromedioSupervision: "2.5 días",

  // Por escuela
  escuelas: [
    {
      id: "esc_001",
      nombre: "Civit",
      total: 45,
      pendientes: 8,
      aprobados: 35,
      rechazados: 2,
      porcentajeAprobacion: 78
    },
    // ...
  ]
};
```

### 6.2 Notificaciones

#### Para Usuario ESCUELA:
- 🔔 "Supervisor rechazó el analítico DNI 12345678. Requiere correcciones."
- ✅ "Supervisor aprobó el analítico DNI 87654321."

#### Para Usuario SUPERVISIÓN:
- 🔔 "Hay 5 nuevos analíticos pendientes de supervisión."
- ⚠️ "El analítico DNI 12345678 lleva 5 días sin revisar."

---

## 🛠️ PARTE 7: IMPLEMENTACIÓN PASO A PASO

### Fase 1: Backend - Modelo de Datos (2-3 horas)
1. ✅ Agregar campo `escuelasAsignadas` a usuarios
2. ✅ Agregar campos de supervisión a analíticos
3. ✅ Crear middleware `supervisionOControl`
4. ✅ Crear middleware `verificarAccesoSupervision`
5. ✅ Migrar datos existentes

### Fase 2: Backend - Endpoints (3-4 horas)
1. ✅ Implementar endpoints de supervisión
2. ✅ Modificar endpoints existentes
3. ✅ Agregar validaciones
4. ✅ Probar con Postman/curl

### Fase 3: Frontend - Dashboard Supervisor (4-5 horas)
1. ✅ Crear `dashboard-supervision.html`
2. ✅ Implementar filtros y búsqueda
3. ✅ Crear modal de supervisión
4. ✅ Integrar con API

### Fase 4: Frontend - Gestión de Supervisores (2-3 horas)
1. ✅ Crear `supervisores.html` (solo CONTROL)
2. ✅ CRUD de supervisores
3. ✅ Asignación de escuelas
4. ✅ Integrar con API

### Fase 5: Frontend - Modificaciones para Escuela (1-2 horas)
1. ✅ Agregar indicadores de supervisión
2. ✅ Mostrar observaciones del supervisor
3. ✅ Alertas de correcciones requeridas

### Fase 6: Pruebas y Ajustes (2-3 horas)
1. ✅ Probar flujo completo
2. ✅ Validar permisos
3. ✅ Ajustar UI/UX
4. ✅ Documentar

**TIEMPO TOTAL ESTIMADO: 14-20 horas**

---

## ⚠️ PARTE 8: CONSIDERACIONES Y DESAFÍOS

### 8.1 Desafíos Técnicos

1. **Migración de Datos**
   - Los analíticos existentes no tienen campos de supervisión
   - Solución: Script de migración que agregue campos con valores por defecto

2. **Asignación de Escuelas**
   - ¿Cómo asignar escuelas existentes a supervisores?
   - Solución: Interfaz de asignación masiva para CONTROL

3. **Permisos Complejos**
   - Supervisión tiene acceso selectivo
   - Solución: Middleware robusto con validación

### 8.2 Decisiones Pendientes

❓ **¿Puede un supervisor auto-asignarse escuelas?**
   - Recomendación: NO, solo CONTROL puede asignar

❓ **¿Puede una escuela tener múltiples supervisores?**
   - Recomendación: SÍ, para redundancia

❓ **¿Qué pasa si no hay supervisor asignado?**
   - Recomendación: Analítico queda "listo" sin supervisión requerida

❓ **¿Supervisión es obligatoria o opcional?**
   - Recomendación: CONFIGURABLE por escuela

### 8.3 Mejoras Futuras

🚀 **Fase 2 (Futuro):**
- Sistema de notificaciones por email
- Dashboard con gráficos estadísticos
- Historial de cambios de supervisión
- Exportación de reportes en PDF
- Chat entre supervisor y escuela
- App móvil para supervisores

---

## 📝 PARTE 9: RESUMEN Y PRÓXIMOS PASOS

### Resumen Ejecutivo

✅ **Factible:** La implementación es completamente viable con la arquitectura actual
✅ **Escalable:** El diseño permite crecer sin problemas
✅ **Mantenible:** Código limpio y documentado
⚠️ **Tiempo:** Requiere 14-20 horas de desarrollo
💰 **Costo:** Desarrollo interno, sin costos adicionales

### Checklist de Implementación

```
[ ] Revisar y aprobar este plan
[ ] Crear rama Git: feature/rol-supervision
[ ] Fase 1: Modelo de datos (backend)
[ ] Fase 2: Endpoints (backend)
[ ] Fase 3: Dashboard supervisor (frontend)
[ ] Fase 4: Gestión supervisores (frontend)
[ ] Fase 5: Modificaciones escuela (frontend)
[ ] Fase 6: Pruebas completas
[ ] Migrar datos de producción
[ ] Capacitar usuarios
[ ] Deploy a producción
[ ] Monitorear primera semana
```

### ¿Listo para Empezar?

Una vez que apruebes este plan, podemos comenzar con:
1. **Primero:** Modelo de datos y migración
2. **Segundo:** Endpoints del backend
3. **Tercero:** Interfaz de usuario

---

**Documento creado:** 06/11/2025 18:30 hs
**Versión:** 1.0
**Estado:** 📝 Esperando aprobación
