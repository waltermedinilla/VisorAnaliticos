@echo off
title Panel de Control - Visor de Analiticos
cls

echo ============================================
echo    PANEL DE CONTROL - VISOR DE ANALITICOS
echo ============================================
echo.
echo Iniciando aplicacion...
echo.

python panel-control.py

if errorlevel 1 (
    echo.
    echo ERROR: No se pudo iniciar el panel de control
    echo.
    echo Posibles causas:
    echo - Python no esta instalado
    echo - Python no esta en el PATH
    echo - Falta el archivo panel-control.py
    echo.
    pause
)
