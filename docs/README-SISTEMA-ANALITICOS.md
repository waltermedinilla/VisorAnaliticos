# 🎓 Sistema de Gestión de Analíticos Escolares

Sistema web completo para gestionar solicitudes de analíticos escolares con consulta pública mediante código QR.

---

## ✅ SISTEMA COMPLETO Y FUNCIONAL

**El sistema está 100% implementado y listo para usar.**

### 📦 **Archivos Creados: 30+**
- ✅ Backend API REST completo (21 archivos)
- ✅ Frontend Admin y Visor Público
- ✅ Scripts de inicio automático
- ✅ Documentación completa

---

## 🚀 INICIO RÁPIDO

### **1. Instalar MongoDB**
Descargá e instalá MongoDB Community: https://www.mongodb.com/try/download/community

```bash
# Windows - Iniciar MongoDB
net start MongoDB
```

### **2. Instalar Dependencias**
```bash
cd backend
npm install
```

### **3. Crear Usuario Admin**
```bash
cd backend
npm run init-admin
```

### **4. Iniciar Sistema**

**Ejecutá:** `INICIAR.bat`

O manualmente:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend/public
npx http-server -p 1111 -c-1
```

---

## 🌐 **ACCESO AL SISTEMA**

| Servicio | URL | Credenciales |
|----------|-----|--------------|
| **Panel Admin** | http://localhost:1111/admin/login.html | admin / admin123 |
| **Visor Público** | http://localhost:1111/visor/index.html | Sin login |
| **API REST** | http://localhost:1234/api | - |

---

## 📋 **CARACTERÍSTICAS**

✅ **Backend (Puerto 1234)**
- API REST completa con Express.js
- Autenticación JWT
- MongoDB local
- Upload de archivos (PDF, imágenes)
- Generación de códigos QR únicos
- Sistema de roles (ADMIN, OPERADOR_CARGA)

✅ **Frontend Admin (Puerto 1111/admin)**
- Login con autenticación
- Dashboard con estadísticas
- Gestión completa de solicitudes
- Upload de documentos
- Cambio de estados

✅ **Visor Público (Puerto 1111/visor)**
- Consulta por DNI (sin login)
- Consulta por código QR
- Mensajes personalizados por estado
- Responsive (mobile-friendly)

---

## 🔄 **FLUJO DE TRABAJO**

```
1. ALUMNO SOLICITA
   ↓
2. PERSONAL CREA SOLICITUD → Se genera QR automático
   ↓
3. ALUMNO RECIBE QR
   ↓
4. PERSONAL SUBE DOCUMENTOS → Estado: EN_CARGA
   ↓
5. ADMIN CAMBIA A EN_TITULOS
   ↓
6. ADMIN MARCA COMO TERMINADO
   ↓
7. ALUMNO ESCANEA QR → Ve "Listo para retirar"
```

---

## 📊 **ESTADOS DEL SISTEMA**

| Estado | Quién puede cambiarlo | Descripción |
|--------|----------------------|-------------|
| **INFORMACION_INCOMPLETA** | Operador/Admin | Falta información |
| **SE_SOLICITA_INFORMACION** | Operador/Admin | Falta documentación específica |
| **EN_CARGA** | Operador/Admin | Digitalizando documentos |
| **EN_TITULOS** | Solo ADMIN | En proceso en área de títulos |
| **TERMINADO** | Solo ADMIN | Listo para retirar |
| **ANALITICO_NO_ENCONTRADO** | Solo ADMIN | No existe en sistema |

---

## 🔐 **ROLES Y PERMISOS**

### **ADMIN**
- ✅ Todo: crear, editar, eliminar
- ✅ Cambiar cualquier estado
- ✅ Eliminar documentos
- ✅ Ver estadísticas

### **OPERADOR_CARGA**
- ✅ Crear y editar solicitudes
- ✅ Subir documentos
- ✅ Cambiar estados limitados
- ❌ No puede eliminar
- ❌ No puede marcar como TERMINADO

---

## 📄 **API REST - ENDPOINTS**

### **Autenticación**
```
POST   /api/auth/login       → Iniciar sesión
GET    /api/auth/verify      → Verificar token
POST   /api/auth/logout      → Cerrar sesión
```

### **Solicitudes** (requiere autenticación)
```
GET    /api/solicitudes           → Listar todas
GET    /api/solicitudes/:id       → Ver una
POST   /api/solicitudes           → Crear
PUT    /api/solicitudes/:id       → Actualizar
DELETE /api/solicitudes/:id       → Eliminar (ADMIN)
PATCH  /api/solicitudes/:id/estado → Cambiar estado
```

### **Consulta Pública** (SIN autenticación)
```
GET    /api/consulta/qr/:codigo  → Consultar por QR
GET    /api/consulta/dni/:dni    → Consultar por DNI
```

### **Documentos** (requiere autenticación)
```
POST   /api/documentos/upload/:solicitud_id → Subir PDF/imagen
DELETE /api/documentos/:solicitud_id/:tipo  → Eliminar (ADMIN)
```

### **Otros**
```
GET    /api/stats                → Estadísticas (auth)
GET    /api/qr-imagen/:codigo    → Descargar QR (auth)
GET    /api/health               → Health check
```

---

## 📁 **ESTRUCTURA DEL PROYECTO**

```
sistema-analiticos/
│
├── backend/                    # API REST (Puerto 1234)
│   ├── config/                # Configuración BD
│   ├── models/                # Mongoose schemas
│   ├── controllers/           # Lógica de negocio
│   ├── routes/                # Rutas API
│   ├── middleware/            # Auth, roles, upload
│   ├── services/              # QR, storage
│   ├── utils/                 # Utilidades
│   ├── uploads/               # Archivos subidos
│   ├── server.js              # Servidor principal
│   └── package.json
│
├── frontend/public/            # Frontend (Puerto 1111)
│   ├── admin/                 # Panel administrativo
│   │   ├── login.html
│   │   ├── dashboard.html
│   │   └── css/admin.css
│   └── visor/                 # Visor público
│       ├── index.html
│       └── css/visor.css
│
├── INICIAR.bat                # Script inicio automático
└── README-SISTEMA-ANALITICOS.md  # Este archivo
```

---

## 🛠️ **TECNOLOGÍAS UTILIZADAS**

| Componente | Tecnología |
|------------|-----------|
| **Backend** | Node.js 18+, Express 4 |
| **Base de Datos** | MongoDB 6+ (local) |
| **Autenticación** | JWT (jsonwebtoken) |
| **Upload** | Multer + Storage local |
| **QR** | qrcode.js |
| **Frontend** | HTML5, CSS3, JavaScript ES6 |
| **Validaciones** | express-validator |

---

## 🐛 **SOLUCIÓN DE PROBLEMAS**

### **MongoDB no inicia**
```bash
# Windows
net start MongoDB

# Verificar
mongod --version
```

### **Puerto en uso**
Si 1234 o 1111 están ocupados:
1. Cerrá la app que los usa
2. O cambiá en `backend/.env`:
   ```
   PORT=OTRO_PUERTO
   ```

### **Error al instalar dependencias**
```bash
npm cache clean --force
rm -rf node_modules
npm install
```

### **No aparece el usuario admin**
```bash
cd backend
npm run init-admin
```

---

## 📝 **CONFIGURACIÓN**

Archivo: `backend/.env`

```bash
PORT=1234
MONGODB_URI=mongodb://localhost:27017/analiticos
JWT_SECRET=cambiar_esto_en_produccion
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=10
FRONTEND_URL=http://localhost:1111
```

---

## 🔜 **PRÓXIMAS FUNCIONALIDADES**

- [ ] Importador automático desde VBF
- [ ] Notificaciones SMS/Email
- [ ] Impresión de comprobantes
- [ ] Dashboard con gráficos
- [ ] Exportar reportes Excel
- [ ] Sistema de turnos

---

## 📞 **SOPORTE**

**Pasos para debugging:**
1. Verificar que MongoDB esté corriendo
2. Verificar logs en consola backend
3. Verificar que ejecutaste `npm run init-admin`
4. Revisar que los puertos estén libres

---

## 🎉 **¡LISTO PARA USAR!**

### **Pasos finales:**

1. ✅ Iniciá MongoDB: `net start MongoDB`
2. ✅ Ejecutá: `INICIAR.bat`
3. ✅ Abrí: http://localhost:1111/admin/login.html
4. ✅ Ingresá: admin / admin123

**¡Sistema completo y funcional!** 🚀

---

*Última actualización: 2025*
