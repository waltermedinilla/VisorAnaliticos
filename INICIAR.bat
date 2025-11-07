@echo off
chcp 65001 > nul
color 0A
cls

echo.
echo ╔══════════════════════════════════════════════════════════════════╗
echo ║                                                                  ║
echo ║          🚀 VISOR DE ANALÍTICOS ESCOLARES 🚀                    ║
echo ║                                                                  ║
echo ╚══════════════════════════════════════════════════════════════════╝
echo.
echo Iniciando sistema...
echo.

REM Verificar si Node.js está instalado
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ ERROR: Node.js no está instalado
    echo.
    echo Por favor, instalá Node.js desde: https://nodejs.org
    echo.
    pause
    exit /b 1
)

REM Verificar si npm está instalado
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ ERROR: npm no está disponible
    echo.
    pause
    exit /b 1
)

REM Verificar e instalar dependencias del backend si es necesario
if not exist "backend\node_modules" (
    echo 📦 Instalando dependencias del backend...
    cd backend
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ ERROR: Fallo la instalación de dependencias
        pause
        exit /b 1
    )
    cd ..
    echo.
)

REM Verificar e instalar http-server globalmente si es necesario
call npm list -g http-server >nul 2>nul
if %errorlevel% neq 0 (
    echo 📦 Instalando http-server globalmente...
    call npm install -g http-server
    echo.
)

echo.
echo [1/2] Iniciando Backend API (Puerto 1234)...
cd backend
start "🚀 Backend API - Puerto 1234" cmd /k "npm start"
timeout /t 3 /nobreak > nul
cd ..

echo [2/2] Iniciando Frontend (Puerto 1111)...
cd frontend\public
start "🌐 Frontend - Puerto 1111" cmd /k "http-server -p 1111 -c-1"
timeout /t 2 /nobreak > nul
cd ..\..

echo Esperando que los servicios inicien...
timeout /t 3 /nobreak > nul

cls
echo.
echo ╔══════════════════════════════════════════════════════════════════╗
echo ║                                                                  ║
echo ║          ✅ SISTEMA INICIADO EXITOSAMENTE ✅                    ║
echo ║                                                                  ║
echo ╚══════════════════════════════════════════════════════════════════╝
echo.
echo 📡 Backend API:         http://localhost:1234
echo 🌐 Frontend:            http://localhost:1111
echo.
echo 🔧 Panel Admin:         http://localhost:1111/admin/dashboard.html
echo 🌍 Visor Público:       http://localhost:1111/visor/index.html
echo.
echo 📚 API Health Check:    http://localhost:1234/api/health
echo.
echo ════════════════════════════════════════════════════════════════════
echo.
echo ℹ️  INFORMACIÓN DEL SISTEMA:
echo    - Base de datos: Archivo JSON (backend/data/analiticos.json)
echo    - Sin autenticación requerida
echo    - Sin MongoDB necesario
echo.
echo ════════════════════════════════════════════════════════════════════
echo.
echo 🔴 Para detener: Cerrá las ventanas CMD del backend y frontend
echo.
echo Presioná cualquier tecla para abrir el navegador...
pause >nul

REM Abrir navegador en el dashboard
start http://localhost:1111/admin/dashboard.html

echo.
echo Sistema en ejecución...
echo.
pause
