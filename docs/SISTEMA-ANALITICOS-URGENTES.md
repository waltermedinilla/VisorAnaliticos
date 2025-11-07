# 🔥 Sistema de Analíticos Urgentes

**Fecha:** 07 de Noviembre de 2025
**Estado:** ✅ IMPLEMENTADO

---

## 📋 Descripción

El sistema de analíticos urgentes permite marcar ciertos analíticos como prioritarios, notificando visualmente a los supervisores que estos casos requieren atención inmediata.

---

## 🎯 Funcionalidad

### Campo `urgente` en Analíticos

Se agregó el campo `urgente` al modelo de analíticos con las siguientes características:

**Valores posibles:**
- `true` (boolean) - El analítico es urgente
- `false` o ausente - El analítico NO es urgente
- String con motivo - El analítico es urgente con motivo específico

**Campos relacionados:**
- `urgente`: Boolean o String
- `motivoUrgencia`: String opcional con el motivo de urgencia

---

## 📊 Visualización

### Dashboard de Supervisión

Los supervisores ven tarjetas de sus escuelas asignadas con:

```
╔══════════════════════════════════════════╗
║  🔥 2 URGENTES                           ║  ← Badge rojo animado
║                                          ║
║  🏫 Escuela Civit                        ║
║                                          ║
║  ⏳ Pendientes       5                   ║
║  ✅ Listos           3                   ║
║  ❌ Rechazados       1                   ║
╚══════════════════════════════════════════╝
```

**Características visuales:**
- Badge rojo con gradiente en esquina superior derecha
- Animación de pulso para llamar la atención
- Contador de analíticos urgentes
- Solo aparece si hay urgentes (> 0)

---

## 💻 Implementación Técnica

### Backend

**Endpoint:** `GET /api/supervision/estadisticas-por-escuela`

```javascript
{
  "success": true,
  "data": [
    {
      "escuelaId": "esc_001",
      "pendientes": 5,
      "listos": 3,
      "rechazados": 1,
      "urgentes": 2,        // ← Nuevo campo
      "total": 9
    }
  ]
}
```

**Lógica de conteo de urgentes:**
```javascript
const urgentes = analiticosEscuela.filter(a => {
  if (typeof a.urgente === 'boolean') {
    return a.urgente === true;
  }
  if (typeof a.urgente === 'string' && a.urgente.trim() !== '') {
    return true;
  }
  return false;
}).length;
```

### Frontend

**Archivo:** `frontend/public/admin/dashboard-supervision.html`

**Estilos CSS:**
```css
.badge-urgente {
  position: absolute;
  top: 12px;
  right: 12px;
  background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
  color: white;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(255, 65, 108, 0.4);
  animation: pulse-urgent 2s infinite;
}

@keyframes pulse-urgent {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 2px 8px rgba(255, 65, 108, 0.4);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(255, 65, 108, 0.6);
  }
}
```

---

## 📝 Ejemplos de Uso

### Ejemplo 1: Marcar analítico como urgente (boolean)

```json
{
  "dni": "87654321",
  "apellido": "Rodríguez",
  "nombre": "Juan",
  "estado": "pendiente",
  "urgente": true,
  "motivoUrgencia": "Estudiante viaja al exterior la próxima semana"
}
```

### Ejemplo 2: Marcar analítico como urgente (string)

```json
{
  "dni": "31284955",
  "apellido": "Montenegro",
  "nombre": "Daniela",
  "estado": "pendiente",
  "urgente": "2025-11-15",  // Fecha límite
  "motivoUrgencia": "Necesita para trámite de beca universitaria"
}
```

### Ejemplo 3: Analítico NO urgente

```json
{
  "dni": "26386562",
  "apellido": "Araya",
  "nombre": "Fernando",
  "estado": "listo"
  // Sin campo urgente, o urgente: false
}
```

---

## 🔄 Flujo de Trabajo

### Desde el Rol Escuela

1. Al crear/editar un analítico, marcar checkbox "Urgente"
2. Opcional: Ingresar motivo de urgencia
3. Guardar

### Desde el Rol Supervisión

1. Ver dashboard con tarjetas de escuelas
2. Identificar visualmente escuelas con urgentes (badge rojo)
3. Priorizar revisión de analíticos urgentes
4. Procesar según workflow habitual

---

## 🎨 Diseño Visual

### Badge Urgente

**Colores:**
- Fondo: Gradiente rojo (#ff416c → #ff4b2b)
- Texto: Blanco (#ffffff)
- Shadow: rgba(255, 65, 108, 0.4)

**Animación:**
- Pulso cada 2 segundos
- Escala de 1.0 a 1.05
- Shadow se intensifica en el pulso

**Texto:**
- "🔥 1 URGENTE" (singular)
- "🔥 2 URGENTES" (plural)

---

## 📊 Estadísticas

Las estadísticas de urgentes se calculan en tiempo real:

```javascript
// Por escuela
GET /api/supervision/estadisticas-por-escuela
→ Incluye contador de urgentes por cada escuela

// Globales (futuro)
GET /api/supervision/estadisticas
→ Puede incluir total de urgentes
```

---

## 🔜 Mejoras Futuras

### Funcionalidades Planeadas

- [ ] Filtro de "solo urgentes" en tabla de analíticos
- [ ] Notificaciones push para urgentes
- [ ] Fecha límite de urgencia
- [ ] Historial de analíticos urgentes
- [ ] Reportes de tiempo de respuesta en urgentes
- [ ] Priorización automática en lista
- [ ] Badge urgente también en tabla de analíticos
- [ ] Campo de urgencia en formulario de creación/edición

### Mejoras de UX

- [ ] Ordenar urgentes primero en la tabla
- [ ] Color diferente en filas de urgentes
- [ ] Tooltip con motivo de urgencia
- [ ] Conteo de días restantes (si hay fecha límite)

---

## 🐛 Consideraciones

### Validaciones

- El campo `urgente` es opcional
- Si no existe, se trata como `false`
- Si es string vacío, se trata como `false`
- Si es boolean `true`, es urgente
- Si es string no vacío, es urgente

### Retrocompatibilidad

- Analíticos antiguos sin campo `urgente` funcionan normal
- No se requiere migración de datos
- Campo opcional en formularios

### Performance

- El conteo de urgentes se hace en memoria (rápido)
- No afecta tiempos de carga significativamente
- Estadísticas se cachean en frontend

---

## 📄 Changelog

### v1.0.0 - 2025-11-07

**Agregado:**
- Campo `urgente` al modelo de analíticos
- Campo `motivoUrgencia` (opcional)
- Badge visual en tarjetas de escuelas
- Endpoint `/api/supervision/estadisticas-por-escuela`
- Contador de urgentes por escuela
- Animación de pulso en badge
- Ejemplos en `analiticos.json`

**Modificado:**
- Dashboard de supervisión con tarjetas visuales
- Eliminados menús innecesarios del sidebar
- Función `mostrarEscuelas()` con grid de tarjetas

---

## 👨‍💻 Uso para Desarrolladores

### Agregar urgente en creación de analítico

```javascript
const nuevoAnalitico = {
  dni: "12345678",
  apellido: "Pérez",
  nombre: "Juan",
  estado: "pendiente",
  escuelaId: "esc_001",

  // Marcar como urgente
  urgente: true,
  motivoUrgencia: "Viaje al exterior"
};
```

### Verificar si es urgente

```javascript
function esUrgente(analitico) {
  if (typeof analitico.urgente === 'boolean') {
    return analitico.urgente === true;
  }
  if (typeof analitico.urgente === 'string' && analitico.urgente.trim() !== '') {
    return true;
  }
  return false;
}
```

### Filtrar solo urgentes

```javascript
const urgentes = analiticos.filter(a => {
  return esUrgente(a);
});
```

---

**Documento creado:** 07/11/2025
**Versión:** 1.0.0
**Estado:** Implementado y Funcionando
