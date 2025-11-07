# 📋 PLAN DE TRABAJO: SISTEMA DE AUTENTICACIÓN Y ROLES

Sistema de Gestión de Analíticos - Implementación de Roles (General, Escuela, Control)

**Fecha:** 05/01/2025
**Tiempo Estimado Total:** 6-8 horas
**Progreso Actual:** 15% (1 hora)

---

## 🎯 OBJETIVO

Implementar sistema completo de autenticación con 3 niveles de acceso:
- **GENERAL**: Acceso público al visor (sin login)
- **ESCUELA**: Gestión de analíticos de una escuela específica (con login)
- **CONTROL**: Super admin con acceso total al sistema (con login)

---

## ✅ FASE 1: BACKEND - ESTRUCTURA BASE (1 hora)

### ✅ Checkpoint 1.1: Archivos JSON de Datos
- [x] Crear `backend/data/usuarios.json` (2 usuarios iniciales)
- [x] Crear `backend/data/escuelas.json` (1 escuela inicial)
- [x] Definir estructura de datos para usuarios
- [x] Definir estructura de datos para escuelas

**Estado:** ✅ COMPLETADO

---

### ✅ Checkpoint 1.2: Dependencias y Utilidades
- [x] Agregar bcrypt a package.json
- [x] Agregar jsonwebtoken a package.json
- [x] Crear `backend/utils/auth.js` (funciones de autenticación)
- [x] Crear `backend/utils/generatePasswords.js` (generador de hashes)

**Estado:** ✅ COMPLETADO

---

### ✅ Checkpoint 1.3: Middleware de Autenticación
- [x] Crear `backend/middleware/authMiddleware.js`
- [x] Implementar middleware `autenticado()`
- [x] Implementar middleware `requiereRol()`
- [x] Implementar middleware `soloControl()`
- [x] Implementar middleware `escuelaOControl()`
- [x] Implementar middleware `verificarAccesoEscuela()`

**Estado:** ✅ COMPLETADO

---

### ❌ Checkpoint 1.4: Instalar Dependencias
- [ ] Ejecutar `npm install` en carpeta backend
- [ ] Verificar que bcrypt se instaló correctamente
- [ ] Verificar que jsonwebtoken se instaló correctamente

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 5 minutos

---

### ❌ Checkpoint 1.5: Generar Passwords Hasheadas
- [ ] Ejecutar `node utils/generatePasswords.js`
- [ ] Copiar hashes generados
- [ ] Actualizar `usuarios.json` con hashes reales
- [ ] Probar login con passwords hasheadas

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 5 minutos

---

## ❌ FASE 2: BACKEND - ENDPOINTS DE AUTENTICACIÓN (1 hora)

### ❌ Checkpoint 2.1: Integrar Middleware en server.js
- [ ] Importar módulos de autenticación en server.js
- [ ] Importar middleware en server.js
- [ ] Configurar variables de entorno JWT_SECRET

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 10 minutos

---

### ❌ Checkpoint 2.2: Endpoint de Login
- [ ] `POST /api/auth/login` - Autenticar usuario
- [ ] Validar username y password
- [ ] Generar y retornar JWT token
- [ ] Incluir datos del usuario en respuesta
- [ ] Probar con Postman/Thunder Client

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

### ❌ Checkpoint 2.3: Endpoints de Verificación
- [ ] `GET /api/auth/verify` - Verificar token válido
- [ ] `GET /api/auth/me` - Obtener datos del usuario logueado
- [ ] `POST /api/auth/logout` - Cerrar sesión (opcional)
- [ ] Probar endpoints con token

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 15 minutos

---

### ❌ Checkpoint 2.4: Proteger Endpoints Existentes
- [ ] Agregar middleware `autenticado` a POST/PUT/DELETE de analíticos
- [ ] Agregar middleware `escuelaOControl` a GET de analíticos
- [ ] Modificar GET de configuración según rol
- [ ] Modificar POST de configuración según rol
- [ ] Mantener GET de analíticos/:dni público (visor)

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

## ❌ FASE 3: BACKEND - ENDPOINTS DE USUARIOS (1 hora)

### ❌ Checkpoint 3.1: CRUD de Usuarios (Solo CONTROL)
- [ ] `GET /api/usuarios` - Listar todos (con filtros)
- [ ] `GET /api/usuarios/:id` - Obtener uno
- [ ] `POST /api/usuarios` - Crear usuario
- [ ] `PUT /api/usuarios/:id` - Actualizar usuario
- [ ] `DELETE /api/usuarios/:id` - Eliminar usuario (soft delete)
- [ ] `POST /api/usuarios/:id/reset-password` - Resetear contraseña
- [ ] Agregar middleware `soloControl` a todos

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 40 minutos

---

### ❌ Checkpoint 3.2: Validaciones de Usuarios
- [ ] Validar que username sea único
- [ ] Validar formato de email
- [ ] Validar que escuelaId existe (si rol = escuela)
- [ ] No permitir eliminar usuario propio
- [ ] No permitir cambiar rol a CONTROL sin ser CONTROL

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

## ❌ FASE 4: BACKEND - ENDPOINTS DE ESCUELAS (1 hora)

### ❌ Checkpoint 4.1: CRUD de Escuelas (Solo CONTROL)
- [ ] `GET /api/escuelas` - Listar todas
- [ ] `GET /api/escuelas/:id` - Obtener una
- [ ] `POST /api/escuelas` - Crear escuela
- [ ] `PUT /api/escuelas/:id` - Actualizar escuela
- [ ] `DELETE /api/escuelas/:id` - Desactivar escuela
- [ ] `GET /api/escuelas/:id/usuarios` - Usuarios de la escuela
- [ ] Agregar middleware `soloControl` a todos

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 40 minutos

---

### ❌ Checkpoint 4.2: Relación Escuelas-Analíticos
- [ ] Agregar campo `escuelaId` al modelo de analíticos
- [ ] Migrar analíticos existentes a escuela por defecto
- [ ] Filtrar analíticos por escuela según rol usuario
- [ ] Validar que escuelaId existe al crear analítico

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

## ❌ FASE 5: FRONTEND - PÁGINA DE LOGIN (45 minutos)

### ❌ Checkpoint 5.1: Crear HTML de Login
- [ ] Crear archivo `frontend/public/admin/login.html`
- [ ] Diseñar formulario de login (username, password)
- [ ] Agregar logo y branding
- [ ] Agregar link al visor público
- [ ] Diseño responsive

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

### ❌ Checkpoint 5.2: Lógica de Login
- [ ] Implementar función `login()` en JavaScript
- [ ] Llamar a API `/api/auth/login`
- [ ] Guardar token en localStorage
- [ ] Guardar datos de usuario en localStorage
- [ ] Redirigir al dashboard después de login exitoso
- [ ] Mostrar errores de login (usuario/password incorrectos)

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 25 minutos

---

## ❌ FASE 6: FRONTEND - PROTECCIÓN DE RUTAS (30 minutos)

### ❌ Checkpoint 6.1: Archivo Auth Guard
- [ ] Crear `frontend/public/admin/js/auth-guard.js`
- [ ] Verificar si hay token en localStorage
- [ ] Redirigir a login si no hay token
- [ ] Verificar token con API `/api/auth/verify`
- [ ] Guardar datos del usuario en variable global

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 15 minutos

---

### ❌ Checkpoint 6.2: Proteger Páginas Existentes
- [ ] Agregar `<script src="js/auth-guard.js">` a dashboard.html
- [ ] Agregar script a configuracion.html
- [ ] Agregar script a banner-imprimir.html (opcional)
- [ ] NO proteger visor/index.html (público)

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 15 minutos

---

## ❌ FASE 7: FRONTEND - MODIFICAR SIDEBAR (30 minutos)

### ❌ Checkpoint 7.1: Sidebar Dinámico según Rol
- [ ] Modificar sidebar en todas las páginas admin
- [ ] Mostrar "👥 Usuarios" solo si rol = control
- [ ] Mostrar "🏫 Escuelas" solo si rol = control
- [ ] Agregar opción "🚪 Cerrar Sesión"
- [ ] Mostrar nombre del usuario logueado
- [ ] Implementar función `logout()`

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 30 minutos

---

## ❌ FASE 8: FRONTEND - CONFIGURACIÓN POR ROLES (45 minutos)

### ❌ Checkpoint 8.1: Ocultar Secciones según Rol
- [ ] Obtener rol del usuario en configuracion.html
- [ ] Si rol = 'escuela': ocultar sección Base de Datos
- [ ] Si rol = 'escuela': ocultar sección MCP
- [ ] Si rol = 'escuela': ocultar campos de puertos
- [ ] Si rol = 'control': mostrar todo

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

### ❌ Checkpoint 8.2: Guardar Configuración según Rol
- [ ] Modificar función `guardarConfiguracion()`
- [ ] Si rol = 'escuela': no enviar campos restringidos
- [ ] Enviar token en header Authorization
- [ ] Manejar errores 403 (sin permisos)

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 25 minutos

---

## ❌ FASE 9: FRONTEND - PANEL DE USUARIOS (1.5 horas)

### ❌ Checkpoint 9.1: Crear HTML de Usuarios
- [ ] Crear archivo `frontend/public/admin/usuarios.html`
- [ ] Copiar estructura de dashboard.html (sidebar, header)
- [ ] Agregar tabla de usuarios
- [ ] Agregar botón "Nuevo Usuario"
- [ ] Agregar modal para crear/editar usuario

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 30 minutos

---

### ❌ Checkpoint 9.2: Listar Usuarios
- [ ] Implementar función `cargarUsuarios()`
- [ ] Llamar a API `/api/usuarios`
- [ ] Mostrar en tabla: username, nombre, rol, escuela, activo
- [ ] Agregar filtros por rol y escuela
- [ ] Agregar buscador por nombre/username

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

### ❌ Checkpoint 9.3: Crear/Editar Usuario
- [ ] Formulario en modal con campos: username, nombre, email, rol, escuela
- [ ] Si rol = 'escuela': mostrar selector de escuela (requerido)
- [ ] Si rol = 'control': escuela = null
- [ ] Implementar `guardarUsuario()` (POST o PUT)
- [ ] Validar que username es único
- [ ] Resetear contraseña por defecto al crear

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 30 minutos

---

### ❌ Checkpoint 9.4: Eliminar y Resetear Usuario
- [ ] Botón eliminar (confirmación)
- [ ] Implementar soft delete (activo = false)
- [ ] Botón "Resetear Contraseña"
- [ ] Generar nueva contraseña temporal
- [ ] Mostrar contraseña temporal al admin

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

## ❌ FASE 10: FRONTEND - PANEL DE ESCUELAS (1.5 horas)

### ❌ Checkpoint 10.1: Crear HTML de Escuelas
- [ ] Crear archivo `frontend/public/admin/escuelas.html`
- [ ] Tabla de escuelas
- [ ] Botón "Nueva Escuela"
- [ ] Modal para crear/editar escuela

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 30 minutos

---

### ❌ Checkpoint 10.2: Listar Escuelas
- [ ] Implementar función `cargarEscuelas()`
- [ ] Llamar a API `/api/escuelas`
- [ ] Mostrar: nombre, dirección, teléfono, email, activa
- [ ] Mostrar cantidad de usuarios por escuela
- [ ] Buscador de escuelas

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

### ❌ Checkpoint 10.3: Crear/Editar Escuela
- [ ] Formulario: nombre, dirección, teléfono, email, logo
- [ ] Upload de logo (igual que configuración)
- [ ] Implementar `guardarEscuela()` (POST o PUT)
- [ ] Validaciones de campos

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 30 minutos

---

### ❌ Checkpoint 10.4: Ver Usuarios de Escuela
- [ ] Botón "Ver Usuarios" en cada fila
- [ ] Modal o página con lista de usuarios
- [ ] Llamar a `/api/escuelas/:id/usuarios`
- [ ] Opción para crear nuevo usuario desde aquí

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

## ❌ FASE 11: TESTING Y AJUSTES (1 hora)

### ❌ Checkpoint 11.1: Testing de Roles
- [ ] Probar login con usuario 'admin' (control)
- [ ] Probar login con usuario 'escuela' (escuela)
- [ ] Verificar que panel usuarios solo visible para control
- [ ] Verificar que panel escuelas solo visible para control
- [ ] Verificar que escuela no ve configuración BD/MCP

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

### ❌ Checkpoint 11.2: Testing de Permisos
- [ ] Usuario escuela intenta acceder a /admin/usuarios.html (debe redirigir)
- [ ] Usuario escuela intenta llamar API de usuarios (debe dar 403)
- [ ] Usuario escuela solo ve analíticos de su escuela
- [ ] Usuario control ve todos los analíticos

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

### ❌ Checkpoint 11.3: Testing de Flujos Completos
- [ ] Flujo: Usuario público consulta analítico (sin login)
- [ ] Flujo: Usuario escuela gestiona analíticos de su escuela
- [ ] Flujo: Usuario control crea nueva escuela
- [ ] Flujo: Usuario control crea usuario para esa escuela
- [ ] Flujo: Nuevo usuario escuela puede loguearse

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

## ❌ FASE 12: DOCUMENTACIÓN (30 minutos)

### ❌ Checkpoint 12.1: Actualizar README
- [ ] Documentar sistema de roles
- [ ] Documentar usuarios por defecto
- [ ] Documentar endpoints de API
- [ ] Agregar ejemplos de uso

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 20 minutos

---

### ❌ Checkpoint 12.2: Manual de Usuario
- [ ] Crear guía para usuario ESCUELA
- [ ] Crear guía para usuario CONTROL
- [ ] Documentar cómo cambiar contraseñas
- [ ] Documentar cómo crear escuelas/usuarios

**Estado:** ⏳ PENDIENTE
**Tiempo Estimado:** 10 minutos

---

## 📊 RESUMEN DEL PROGRESO

### Estado General
```
✅ Completado:  15%  (3/20 checkpoints principales)
⏳ Pendiente:   85%  (17/20 checkpoints principales)
```

### Desglose por Fase
```
FASE 1: Backend - Estructura Base        [████████████] 100% ✅
FASE 2: Backend - Auth Endpoints         [░░░░░░░░░░░░]   0% ⏳
FASE 3: Backend - Usuarios               [░░░░░░░░░░░░]   0% ⏳
FASE 4: Backend - Escuelas               [░░░░░░░░░░░░]   0% ⏳
FASE 5: Frontend - Login                 [░░░░░░░░░░░░]   0% ⏳
FASE 6: Frontend - Protección            [░░░░░░░░░░░░]   0% ⏳
FASE 7: Frontend - Sidebar               [░░░░░░░░░░░░]   0% ⏳
FASE 8: Frontend - Configuración         [░░░░░░░░░░░░]   0% ⏳
FASE 9: Frontend - Panel Usuarios        [░░░░░░░░░░░░]   0% ⏳
FASE 10: Frontend - Panel Escuelas       [░░░░░░░░░░░░]   0% ⏳
FASE 11: Testing                         [░░░░░░░░░░░░]   0% ⏳
FASE 12: Documentación                   [░░░░░░░░░░░░]   0% ⏳
```

### Tiempo Invertido
```
✅ Completado: 1 hora
⏳ Restante:   5-7 horas
📅 Total:      6-8 horas
```

---

## 🚀 PRÓXIMOS PASOS INMEDIATOS

### Para continuar ahora mismo:

**1. Instalar dependencias (5 min)**
```bash
cd backend
npm install
```

**2. Generar passwords hasheadas (5 min)**
```bash
node utils/generatePasswords.js
```

**3. Continuar con FASE 2: Endpoints de Autenticación (1 hora)**

---

## 📝 NOTAS IMPORTANTES

- ⚠️ El visor público (`/visor/index.html`) permanece sin protección
- ⚠️ Todos los endpoints de dashboard requieren autenticación
- ⚠️ Solo CONTROL puede gestionar usuarios y escuelas
- ⚠️ Usuarios ESCUELA solo ven datos de su propia escuela
- ⚠️ Guardar JWT_SECRET en variable de entorno en producción

---

## ✅ CRITERIOS DE ÉXITO

El sistema estará completamente funcional cuando:

- [ ] Usuario general puede consultar analíticos sin login
- [ ] Usuario escuela puede loguearse y gestionar analíticos de su escuela
- [ ] Usuario escuela NO puede ver configuración de BD/MCP
- [ ] Usuario control puede loguearse y acceder a todo
- [ ] Usuario control puede crear/editar usuarios
- [ ] Usuario control puede crear/editar escuelas
- [ ] Sistema de permisos funciona correctamente (403 al intentar acceso no autorizado)
- [ ] Logout funciona correctamente
- [ ] Token expira después de 7 días

---

**Documento generado:** 05/01/2025
**Última actualización:** 05/01/2025 - 20:30
