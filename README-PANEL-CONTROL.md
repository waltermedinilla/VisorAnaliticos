# 🚀 Panel de Control - Visor de Analíticos

## Descripción

Aplicación de escritorio en Python con interfaz gráfica (Tkinter) para gestionar y controlar el sistema de Visor de Analíticos.

## Características

### 🎯 Control de Servicios

#### Backend (API REST - Puerto 1234)
- ▶️ **Iniciar Backend**: Inicia el servidor Node.js
- ⬛ **Detener Backend**: Detiene el servidor backend
- 🔄 **Reiniciar Backend**: Reinicia el servidor backend
- Estado en tiempo real: 🟢 CORRIENDO / ⚫ DETENIDO

#### Frontend (Servidor Web - Puerto 1111)
- ▶️ **Iniciar Frontend**: Inicia el servidor HTTP
- ⬛ **Detener Frontend**: Detiene el servidor frontend
- 🔄 **Reiniciar Frontend**: Reinicia el servidor frontend
- Estado en tiempo real: 🟢 CORRIENDO / ⚫ DETENIDO

### ⚡ Acciones Rápidas

- 🚀 **Iniciar Todo**: Inicia backend y frontend automáticamente
- ⬛ **Detener Todo**: Detiene ambos servicios
- 🌐 **Abrir Dashboard**: Abre el dashboard en el navegador
- 🗑️ **Limpiar Logs**: Limpia la consola de logs

### 🔧 Utilidades y Scripts

- 🔄 **Migrar a Workflow**: Ejecuta el script de migración de datos al nuevo sistema de workflow
- 📊 **Ver Estado Sistema**: Muestra estadísticas completas del sistema
  - Total de analíticos
  - Analíticos con workflow migrado
  - Distribución por estados
  - Usuarios por rol
  - Estado de servicios
- 📁 **Abrir Carpeta Backend**: Abre la carpeta del backend en el explorador
- 📁 **Abrir Carpeta Frontend**: Abre la carpeta del frontend en el explorador

### 📋 Consola de Logs

- Logs en tiempo real de todos los servicios
- Colores diferenciados por tipo:
  - 🔵 **INFO**: Información general
  - 🟢 **SUCCESS**: Operaciones exitosas
  - 🟡 **WARNING**: Advertencias
  - 🔴 **ERROR**: Errores
- Timestamps automáticos
- Auto-scroll
- Logs de Backend y Frontend separados

## Requisitos

- Python 3.7 o superior
- Node.js instalado
- Tkinter (incluido en la mayoría de instalaciones de Python)

## Instalación

### Windows

1. Asegúrate de tener Python instalado:
   ```cmd
   python --version
   ```

2. Verifica que Node.js esté instalado:
   ```cmd
   node --version
   ```

3. Ejecuta el panel de control:
   ```cmd
   python panel-control.py
   ```

   O simplemente haz doble clic en:
   ```
   INICIAR-PANEL-CONTROL.bat
   ```

## Uso

### Inicio Rápido

1. **Ejecuta el panel de control**:
   - Doble clic en `INICIAR-PANEL-CONTROL.bat`
   - O ejecuta: `python panel-control.py`

2. **Inicia los servicios**:
   - Haz clic en "🚀 Iniciar Todo"
   - O inicia backend y frontend por separado

3. **Abre el dashboard**:
   - Haz clic en "🌐 Abrir Dashboard"
   - O navega manualmente a: http://localhost:1111/admin/login.html

### Migración a Workflow

Para activar el sistema de workflow completo:

1. **Haz un backup** de tus datos (recomendado):
   ```cmd
   copy analiticos.json analiticos.backup.json
   ```

2. **Ejecuta la migración**:
   - Haz clic en "🔄 Migrar a Workflow"
   - Confirma la operación
   - Espera a que termine (verás los logs en tiempo real)

3. **Verifica el resultado**:
   - Haz clic en "📊 Ver Estado Sistema"
   - Verifica que los analíticos tengan el campo `estadoWorkflow`

### Verificar Estado del Sistema

Para ver estadísticas completas:

1. Haz clic en "📊 Ver Estado Sistema"
2. Revisa los logs para ver:
   - Total de analíticos
   - Analíticos con workflow
   - Distribución por estados
   - Usuarios por rol
   - Estado de servicios

## Características Técnicas

### Arquitectura

- **Interfaz**: Tkinter (GUI nativa de Python)
- **Procesos**: subprocess para gestionar Node.js y servidores HTTP
- **Threads**: Threads daemon para leer logs sin bloquear la UI
- **Logs**: ScrolledText con colores y timestamps

### Gestión de Procesos

- Backend: `node server.js` en puerto 1234
- Frontend: `python -m http.server 1111`
- Procesos en background (sin ventanas adicionales en Windows)
- Terminación limpia de procesos al cerrar

### Seguridad

- Confirmación antes de ejecutar migraciones
- Advertencia al cerrar con servicios corriendo
- Timeout en migraciones (30 segundos)
- Captura de errores con logs informativos

## Solución de Problemas

### El panel no inicia

**Problema**: Error al ejecutar `python panel-control.py`

**Solución**:
1. Verifica que Python esté instalado: `python --version`
2. Verifica que Tkinter esté disponible:
   ```python
   python -c "import tkinter"
   ```
3. Si falta Tkinter, instálalo:
   - Windows: Reinstala Python con opción "tcl/tk"
   - Linux: `sudo apt-get install python3-tk`

### Backend no inicia

**Problema**: Error al iniciar el backend

**Solución**:
1. Verifica que Node.js esté instalado: `node --version`
2. Verifica que las dependencias estén instaladas:
   ```cmd
   cd backend
   npm install
   ```
3. Verifica que el puerto 1234 no esté en uso

### Frontend no inicia

**Problema**: Error al iniciar el frontend

**Solución**:
1. Verifica que el puerto 1111 no esté en uso
2. Verifica que la carpeta `frontend/public` exista

### Migración falla

**Problema**: La migración de workflow no se completa

**Solución**:
1. Verifica que el archivo `backend/scripts/migrar-workflow.js` exista
2. Verifica que `analiticos.json` tenga el formato correcto
3. Revisa los logs en la consola para ver el error específico
4. Restaura el backup si es necesario:
   ```cmd
   copy analiticos.backup.json analiticos.json
   ```

## Versiones

### v2.3.0 (Actual)
- ✅ Nueva sección de Utilidades
- ✅ Botón para migración de workflow
- ✅ Visualización de estado del sistema
- ✅ Accesos rápidos a carpetas
- ✅ Ventana más grande (1000x800)

### v2.2.0
- ✅ Control de Backend y Frontend
- ✅ Acciones rápidas
- ✅ Consola de logs con colores
- ✅ Gestión de procesos

## Próximas Mejoras

- [ ] Detección automática de puertos en uso
- [ ] Backup automático antes de migraciones
- [ ] Historial de logs persistente
- [ ] Notificaciones de escritorio
- [ ] Configuración de puertos personalizada
- [ ] Monitoreo de recursos (CPU, RAM)

## Soporte

Para reportar problemas o sugerir mejoras, documenta:
1. Versión del panel de control
2. Sistema operativo
3. Versión de Python y Node.js
4. Logs de la consola
5. Pasos para reproducir el problema

---

**Autor**: Sistema de Gestión de Analíticos Escolares
**Versión**: 2.3.0
**Fecha**: Noviembre 2025
