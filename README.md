# 🎓 Sistema de Gestión de Analíticos Escolares

> Sistema web completo para gestionar solicitudes de analíticos escolares con roles, supervisión y workflow avanzado.

---

## 📋 Tabla de Contenidos

1. [Inicio Rápido](#-inicio-rápido)
2. [Características](#-características)
3. [Arquitectura del Sistema](#-arquitectura-del-sistema)
4. [Roles y Permisos](#-roles-y-permisos)
5. [Sistema de Workflow](#-sistema-de-workflow)
6. [API REST](#-api-rest)
7. [Instalación](#-instalación)
8. [Panel de Control](#-panel-de-control)
9. [Estructura del Proyecto](#-estructura-del-proyecto)
10. [Tecnologías](#-tecnologías)
11. [Solución de Problemas](#-solución-de-problemas)

---

## 🚀 Inicio Rápido

### Opción 1: Panel de Control (Recomendado)

```bash
# Doble clic en el archivo
INICIAR-PANEL-CONTROL.bat
```

El panel de control te permite:
- ✅ Iniciar/detener Backend y Frontend
- ✅ Ver logs en tiempo real
- ✅ Ejecutar migración de workflow
- ✅ Ver estado del sistema
- ✅ Abrir dashboard automáticamente

### Opción 2: Manual

```bash
# Terminal 1 - Backend
cd backend
node server.js

# Terminal 2 - Frontend
cd frontend/public
python -m http.server 1111
```

### Acceso al Sistema

| Servicio | URL | Credenciales |
|----------|-----|--------------|
| **Panel de Control** | `INICIAR-PANEL-CONTROL.bat` | - |
| **Dashboard Admin** | http://localhost:1111/admin/login.html | admin / admin123 |
| **Dashboard Escuela** | http://localhost:1111/admin/login.html | escuela / 123456 |
| **Dashboard Supervisión** | http://localhost:1111/admin/dashboard-supervision.html | supervisor / 123456 |
| **Visor Público** | http://localhost:1111/visor/index.html | Sin login |
| **API REST** | http://localhost:1234/api | - |

---

## ✨ Características

### Backend (Puerto 1234)
- ✅ API REST completa con Express.js
- ✅ Autenticación con JWT
- ✅ Sistema de archivos JSON (sin base de datos)
- ✅ Sistema de roles: CONTROL, ESCUELA, SUPERVISIÓN
- ✅ Upload de documentos (PDF, imágenes)
- ✅ Sistema de workflow completo (10 estados)
- ✅ Historial de cambios
- ✅ Observaciones y notas
- ✅ Middleware de autenticación y autorización

### Frontend Admin
- ✅ **Dashboard Control**: Gestión completa del sistema
- ✅ **Dashboard Escuela**: Gestión de analíticos propios
- ✅ **Dashboard Supervisión**: Revisión y aprobación
- ✅ Gestión de usuarios y escuelas
- ✅ Upload de documentos con vista previa
- ✅ Filtros y búsqueda avanzada
- ✅ Estadísticas en tiempo real
- ✅ Responsive design

### Visor Público
- ✅ Consulta por DNI (sin login)
- ✅ Vista de estado del analítico
- ✅ Información de supervisión
- ✅ Mensajes personalizados
- ✅ Responsive mobile-friendly

---

## 🏗 Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    SISTEMA DE ANALÍTICOS                    │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   FRONTEND   │────▶│   BACKEND    │────▶│    DATOS     │
│  (Puerto     │     │  (Puerto     │     │   (JSON)     │
│   1111)      │     │   1234)      │     │              │
└──────────────┘     └──────────────┘     └──────────────┘
      │                     │                     │
      │                     │                     │
      ├─ Admin             ├─ API REST           ├─ analiticos.json
      ├─ Supervisión       ├─ Auth JWT           ├─ usuarios.json
      ├─ Escuela           ├─ Middleware         ├─ escuelas.json
      └─ Visor Público     └─ Workflow           └─ observaciones/
```

---

## 👥 Roles y Permisos

### 🔐 ROL: CONTROL (Admin)
**Acceso Total al Sistema**

- ✅ Gestionar usuarios (crear, editar, eliminar)
- ✅ Gestionar escuelas
- ✅ Gestionar supervisores
- ✅ Ver todos los analíticos de todas las escuelas
- ✅ Crear, editar, eliminar analíticos
- ✅ Cambiar cualquier estado del workflow
- ✅ Asignar supervisores a escuelas
- ✅ Ver estadísticas globales
- ✅ Ejecutar migraciones

**Dashboards:**
- `dashboard.html` (vista completa)
- `gestion-usuarios.html`
- `gestion-supervisores.html`

---

### 🏫 ROL: ESCUELA
**Gestión de Analíticos Propios**

- ✅ Ver solo sus analíticos
- ✅ Crear nuevos analíticos
- ✅ Editar analíticos propios
- ✅ Upload de documentos
- ✅ Cambiar estados: pedido, confección, envío a revisión
- ✅ Ver observaciones de supervisión
- ✅ Corregir analíticos rechazados
- ❌ No puede eliminar analíticos
- ❌ No puede aprobar/firmar analíticos

**Dashboards:**
- `dashboard.html` (vista filtrada por escuela)

---

### 👨‍💼 ROL: SUPERVISIÓN
**Revisión y Aprobación**

- ✅ Ver analíticos de escuelas asignadas
- ✅ Aprobar analíticos
- ✅ Rechazar con observaciones
- ✅ Firmar analíticos
- ✅ Ver historial de supervisión
- ✅ Estadísticas de su trabajo
- ❌ No puede crear analíticos
- ❌ No puede editar datos del analítico
- ❌ No puede gestionar usuarios

**Dashboards:**
- `dashboard-supervision.html`

---

## 🔄 Sistema de Workflow

### Estados del Workflow

El sistema implementa un flujo completo de 10 estados:

```
1. PEDIDO
   └─> Solicitud inicial del estudiante

2. CONFECCIÓN
   └─> Escuela confecciona el analítico

3. REVISIÓN PENDIENTE
   └─> Enviado a supervisión para revisión

4. RECHAZADO
   └─> Requiere correcciones
   └─> Vuelve a CONFECCIÓN

5. APROBADO REVISIÓN
   └─> Primera revisión aprobada

6. EN ESCUELA
   └─> Devuelto a escuela para preparar firma

7. FIRMA PENDIENTE
   └─> Enviado para firma del supervisor

8. FIRMADO
   └─> Firmado por supervisión

9. CUSTODIA
   └─> En custodia de la escuela

10. ENTREGADO
    └─> Entregado al estudiante (FINAL)
```

### Transiciones Permitidas por Rol

| Estado Actual | Puede cambiar a | Rol Requerido |
|---------------|-----------------|---------------|
| pedido → confección | | Escuela |
| confección → revisión_pendiente | | Escuela |
| revisión_pendiente → rechazado | | Supervisión |
| revisión_pendiente → aprobado | | Supervisión |
| rechazado → confección | | Escuela |
| aprobado → en_escuela | | Supervisión |
| en_escuela → firma_pendiente | | Escuela |
| firma_pendiente → firmado | | Supervisión |
| firmado → custodia | | Supervisión |
| custodia → entregado | | Escuela |

### Historial de Workflow

Cada cambio de estado se registra con:
- 📅 Fecha y hora
- 👤 Usuario que realizó el cambio
- 📝 Observación/motivo
- 🏷️ Estado anterior y nuevo

---

## 📡 API REST

### Autenticación

```javascript
POST /api/auth/login
Body: { username, password }
Response: { success, token, usuario }

GET /api/auth/verify
Headers: { Authorization: 'Bearer <token>' }
Response: { success, usuario }
```

### Analíticos

```javascript
// Listar (según rol)
GET /api/analiticos
Headers: { Authorization: 'Bearer <token>' }

// Obtener uno
GET /api/analiticos/:dni
Headers: { Authorization: 'Bearer <token>' }

// Crear
POST /api/analiticos
Headers: { Authorization: 'Bearer <token>' }
Body: { escuelaId, dni, apellido, nombre, ... }

// Actualizar
PUT /api/analiticos/:dni
Headers: { Authorization: 'Bearer <token>' }
Body: { campos a actualizar }

// Cambiar estado
PATCH /api/analiticos/:dni/estado
Headers: { Authorization: 'Bearer <token>' }
Body: { estado, observacion }
```

### Workflow

```javascript
// Transición de estado
POST /api/analiticos/:dni/workflow/transicion
Headers: { Authorization: 'Bearer <token>' }
Body: { nuevoEstado, observacion }

// Historial
GET /api/analiticos/:dni/workflow/historial
Headers: { Authorization: 'Bearer <token>' }

// Por estado
GET /api/analiticos/workflow/:estado
Headers: { Authorization: 'Bearer <token>' }

// Transiciones disponibles
GET /api/workflow/transiciones-disponibles/:dni
Headers: { Authorization: 'Bearer <token>' }
```

### Supervisión

```javascript
// Analíticos pendientes
GET /api/supervision/pendientes
Headers: { Authorization: 'Bearer <token>' }

// Aprobar
POST /api/supervision/:dni/aprobar
Headers: { Authorization: 'Bearer <token>' }
Body: { observacion }

// Rechazar
POST /api/supervision/:dni/rechazar
Headers: { Authorization: 'Bearer <token>' }
Body: { observacion }

// Estadísticas
GET /api/supervision/estadisticas
Headers: { Authorization: 'Bearer <token>' }
```

### Visor Público

```javascript
// Consulta pública (sin auth)
GET /api/visor/consulta/:dni
Response: { success, data }
```

---

## 💻 Instalación

### Requisitos

- Node.js 16+ (Backend)
- Python 3.7+ (Frontend dev server)
- Navegador moderno (Chrome, Firefox, Edge)

### Paso 1: Instalar Dependencias Backend

```bash
cd backend
npm install
```

Dependencias principales:
- express
- jsonwebtoken
- bcryptjs
- cors
- multer
- express-validator

### Paso 2: Verificar Datos Iniciales

El sistema incluye datos de ejemplo en:
- `analiticos.json` - Analíticos de prueba
- `backend/data/usuarios.json` - Usuarios del sistema
- `backend/data/escuelas.json` - Escuelas

### Paso 3: Iniciar Sistema

**Opción A: Panel de Control** (Recomendado)
```bash
python panel-control.py
# O doble clic en: INICIAR-PANEL-CONTROL.bat
```

**Opción B: Manual**
```bash
# Terminal 1
cd backend
node server.js

# Terminal 2
cd frontend/public
python -m http.server 1111
```

---

## 🎛 Panel de Control

El sistema incluye un panel de control gráfico en Python:

### Características del Panel

- ✅ Iniciar/detener Backend y Frontend
- ✅ Ver logs en tiempo real con colores
- ✅ Ejecutar migración de workflow
- ✅ Ver estado del sistema (analíticos, usuarios, servicios)
- ✅ Abrir dashboard automáticamente
- ✅ Accesos rápidos a carpetas
- ✅ Reiniciar servicios

### Usar el Panel

```bash
# Windows
INICIAR-PANEL-CONTROL.bat

# O manualmente
python panel-control.py
```

Ver documentación completa en: `README-PANEL-CONTROL.md`

---

## 📁 Estructura del Proyecto

```
Visor de Analíticos/
│
├── backend/                          # API REST (Puerto 1234)
│   ├── config/
│   │   └── auth.js                   # Configuración JWT
│   ├── data/
│   │   ├── usuarios.json             # Base de datos usuarios
│   │   └── escuelas.json             # Base de datos escuelas
│   ├── middleware/
│   │   └── authMiddleware.js         # Auth y roles
│   ├── routes/
│   │   └── (archivos de rutas)
│   ├── scripts/
│   │   └── migrar-workflow.js        # Script migración
│   ├── utils/
│   │   └── workflow.js               # Sistema de workflow
│   ├── observaciones/                # Archivos de observaciones
│   ├── server.js                     # Servidor principal
│   └── package.json
│
├── frontend/
│   └── public/                       # Frontend (Puerto 1111)
│       ├── admin/
│       │   ├── login.html            # Login
│       │   ├── dashboard.html        # Dashboard principal
│       │   ├── dashboard-supervision.html
│       │   ├── gestion-usuarios.html
│       │   ├── gestion-supervisores.html
│       │   └── css/
│       │       ├── admin.css
│       │       └── workflow-timeline.css
│       └── visor/
│           ├── index.html            # Visor público
│           └── css/visor.css
│
├── docs/                             # Documentación histórica
│   └── (archivos de planes y reportes)
│
├── analiticos.json                   # Base de datos analíticos
├── login.json                        # Configuración login
├── panel-control.py                  # Panel de control Python
├── INICIAR.bat                       # Script inicio manual
├── INICIAR-PANEL-CONTROL.bat         # Panel de control
├── README.md                         # Este archivo
└── README-PANEL-CONTROL.md           # Doc panel de control
```

---

## 🛠 Tecnologías

### Backend
- **Runtime**: Node.js 16+
- **Framework**: Express.js 4
- **Auth**: JWT (jsonwebtoken)
- **Validación**: express-validator
- **Archivos**: Multer
- **Passwords**: bcryptjs
- **CORS**: cors

### Frontend
- **HTML5** con estructura semántica
- **CSS3** con Flexbox/Grid
- **JavaScript ES6+** vanilla (sin frameworks)
- **Fetch API** para llamadas REST
- **LocalStorage** para tokens

### Base de Datos
- **JSON Files** (sin motor de BD)
- Archivos: `analiticos.json`, `usuarios.json`, `escuelas.json`

### Herramientas
- **Panel de Control**: Python + Tkinter
- **Dev Server**: Python http.server
- **Version Control**: Git

---

## 🐛 Solución de Problemas

### Backend no inicia

**Error**: `Cannot find module 'express'`
```bash
cd backend
npm install
```

**Error**: `Port 1234 already in use`
```bash
# Windows
netstat -ano | findstr :1234
taskkill /PID <PID> /F
```

### Frontend no inicia

**Error**: `Port 1111 already in use`
```bash
# Usa otro puerto
python -m http.server 1112
```

### No puedo hacer login

**Solución**: Verifica credenciales en `backend/data/usuarios.json`

Usuarios por defecto:
```json
{
  "username": "admin",
  "password": "admin123",
  "rol": "control"
}
```

### Panel de Control no funciona

**Error**: `No module named 'tkinter'`
```bash
# Windows: Reinstalar Python con tcl/tk
# Linux:
sudo apt-get install python3-tk
```

### Workflow no aparece

**Solución**: Ejecutar migración desde el Panel de Control:
1. Abrir panel: `python panel-control.py`
2. Clic en "🔄 Migrar a Workflow"
3. Confirmar migración
4. Reiniciar backend

### Archivos JSON corruptos

**Solución**: Restaurar desde backup
```bash
# Si existe backup
copy analiticos.backup.json analiticos.json

# O crear archivo nuevo vacío
echo {"success":true,"count":0,"data":[]} > analiticos.json
```

---

## 📊 Migración a Workflow

Si tu sistema tiene analíticos con el formato antiguo (`estado: pendiente/listo/entregado`), debes migrar al nuevo sistema de workflow:

### Opción 1: Desde Panel de Control

1. Abre el panel: `python panel-control.py`
2. Clic en "🔄 Migrar a Workflow"
3. Confirma la operación
4. Espera a que termine (verás logs)
5. Verifica con "📊 Ver Estado Sistema"

### Opción 2: Desde Terminal

```bash
cd backend
node scripts/migrar-workflow.js
```

### Verificar Migración

```bash
# Desde panel de control
Clic en "📊 Ver Estado Sistema"

# Debe mostrar:
# - Total analíticos
# - Con workflow: X/Y
# - Distribución por estados
```

---

## 🎯 Flujo de Trabajo Completo

### Ejemplo: Proceso de un Analítico

```
1. ESTUDIANTE solicita analítico
   └─> Escuela crea registro en sistema
   └─> Estado: PEDIDO

2. ESCUELA confecciona analítico
   └─> Carga datos del estudiante
   └─> Sube documentación
   └─> Estado: CONFECCIÓN

3. ESCUELA envía a revisión
   └─> Cambia estado a REVISIÓN_PENDIENTE
   └─> Supervisión recibe notificación

4. SUPERVISIÓN revisa

   A) SI HAY ERRORES:
      └─> Rechaza con observaciones
      └─> Estado: RECHAZADO
      └─> Escuela corrige y reenvía
      └─> Vuelve al paso 2

   B) SI ESTÁ BIEN:
      └─> Aprueba primera revisión
      └─> Estado: APROBADO_REVISIÓN
      └─> Devuelve a escuela
      └─> Estado: EN_ESCUELA

5. ESCUELA prepara para firma
   └─> Verifica todo
   └─> Envía a firma
   └─> Estado: FIRMA_PENDIENTE

6. SUPERVISIÓN firma
   └─> Revisa y firma
   └─> Estado: FIRMADO
   └─> Pasa a custodia
   └─> Estado: CUSTODIA

7. ESTUDIANTE retira
   └─> Escuela entrega analítico
   └─> Estado: ENTREGADO (FINAL)
```

---

## 📝 Próximas Mejoras

### Funcionalidades Planeadas

- [ ] Timeline visual del workflow en el frontend
- [ ] Notificaciones en tiempo real
- [ ] Sistema de comentarios entre roles
- [ ] Exportación de reportes Excel
- [ ] Dashboard con gráficos (Chart.js)
- [ ] Filtros avanzados por fechas
- [ ] Sistema de búsqueda global
- [ ] Logs de auditoría
- [ ] Backup automático
- [ ] Modo oscuro

### Mejoras Técnicas

- [ ] Migrar a MongoDB/PostgreSQL
- [ ] Implementar WebSockets
- [ ] Tests unitarios e integración
- [ ] CI/CD con GitHub Actions
- [ ] Docker containers
- [ ] API Documentation (Swagger)

---

## 📄 Licencia

Este proyecto es de uso interno para gestión escolar.

---

## 👨‍💻 Autor

Sistema desarrollado para la gestión de analíticos escolares.

**Versión**: 2.3.0
**Última actualización**: Noviembre 2025

---

## 🆘 Soporte

Para reportar problemas:
1. Revisa esta documentación
2. Verifica los logs en el Panel de Control
3. Consulta "Solución de Problemas"
4. Documenta el error con capturas

---

## 🎉 ¡Sistema Listo!

### Checklist de Inicio

- [ ] Node.js instalado (`node --version`)
- [ ] Python instalado (`python --version`)
- [ ] Dependencias instaladas (`cd backend && npm install`)
- [ ] Panel de control funciona (`python panel-control.py`)
- [ ] Backend inicia correctamente
- [ ] Frontend accesible en localhost:1111
- [ ] Login exitoso con credenciales
- [ ] Workflow migrado (si aplica)

### ¡Listo para producción! 🚀

```bash
# Inicia todo con un comando
python panel-control.py

# O
INICIAR-PANEL-CONTROL.bat
```

---

**¡Gracias por usar el Sistema de Gestión de Analíticos Escolares!** 📚
