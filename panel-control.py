"""
Panel de Control - Visor de Analíticos
Sistema de gestión para iniciar y detener servidores Backend y Frontend
"""

import tkinter as tk
from tkinter import ttk, scrolledtext, messagebox
import subprocess
import os
import threading
import sys
from datetime import datetime

class PanelControl:
    def __init__(self, root):
        self.root = root
        self.root.title("Panel de Control - Visor de Analíticos")
        self.root.geometry("1000x800")
        self.root.resizable(True, True)

        # Variables de estado
        self.proceso_backend = None
        self.proceso_frontend = None
        self.backend_corriendo = False
        self.frontend_corriendo = False

        # Rutas
        self.ruta_proyecto = os.path.dirname(os.path.abspath(__file__))
        self.ruta_backend = os.path.join(self.ruta_proyecto, "backend")
        self.ruta_frontend = os.path.join(self.ruta_proyecto, "frontend", "public")

        # Configurar interfaz
        self.configurar_interfaz()

        # Verificar al iniciar
        self.verificar_estado_inicial()

    def configurar_interfaz(self):
        """Configura toda la interfaz gráfica"""

        # Configurar estilo
        style = ttk.Style()
        style.theme_use('clam')

        # Header
        header = tk.Frame(self.root, bg="#2c3e50", height=80)
        header.pack(fill=tk.X)

        titulo = tk.Label(
            header,
            text="🚀 Panel de Control",
            font=("Segoe UI", 24, "bold"),
            bg="#2c3e50",
            fg="white"
        )
        titulo.pack(pady=20)

        # Frame principal
        main_frame = tk.Frame(self.root, bg="#ecf0f1")
        main_frame.pack(fill=tk.BOTH, expand=True, padx=20, pady=20)

        # ===== BACKEND =====
        self.crear_seccion_backend(main_frame)

        # Separador
        ttk.Separator(main_frame, orient='horizontal').pack(fill=tk.X, pady=15)

        # ===== FRONTEND =====
        self.crear_seccion_frontend(main_frame)

        # Separador
        ttk.Separator(main_frame, orient='horizontal').pack(fill=tk.X, pady=15)

        # ===== ACCIONES RÁPIDAS =====
        self.crear_seccion_acciones(main_frame)

        # Separador
        ttk.Separator(main_frame, orient='horizontal').pack(fill=tk.X, pady=15)

        # ===== UTILIDADES =====
        self.crear_seccion_utilidades(main_frame)

        # Separador
        ttk.Separator(main_frame, orient='horizontal').pack(fill=tk.X, pady=15)

        # ===== CONSOLA DE LOGS =====
        self.crear_consola_logs(main_frame)

        # Footer
        footer = tk.Frame(self.root, bg="#34495e", height=30)
        footer.pack(fill=tk.X, side=tk.BOTTOM)

        footer_text = tk.Label(
            footer,
            text="Sistema de Gestión de Analíticos Escolares v2.3.0 - Panel de Control Mejorado",
            font=("Segoe UI", 9),
            bg="#34495e",
            fg="white"
        )
        footer_text.pack(pady=5)

    def crear_seccion_backend(self, parent):
        """Crea la sección de control del backend"""
        frame = tk.LabelFrame(
            parent,
            text="⚙️  BACKEND - API REST (Puerto 1234)",
            font=("Segoe UI", 12, "bold"),
            bg="#ecf0f1",
            fg="#2c3e50"
        )
        frame.pack(fill=tk.X, pady=10)

        # Estado
        estado_frame = tk.Frame(frame, bg="#ecf0f1")
        estado_frame.pack(fill=tk.X, padx=15, pady=10)

        tk.Label(
            estado_frame,
            text="Estado:",
            font=("Segoe UI", 10, "bold"),
            bg="#ecf0f1"
        ).pack(side=tk.LEFT)

        self.label_estado_backend = tk.Label(
            estado_frame,
            text="⚫ DETENIDO",
            font=("Segoe UI", 10, "bold"),
            bg="#ecf0f1",
            fg="#e74c3c"
        )
        self.label_estado_backend.pack(side=tk.LEFT, padx=10)

        # Botones
        botones_frame = tk.Frame(frame, bg="#ecf0f1")
        botones_frame.pack(fill=tk.X, padx=15, pady=10)

        self.btn_iniciar_backend = tk.Button(
            botones_frame,
            text="▶ Iniciar Backend",
            command=self.iniciar_backend,
            bg="#27ae60",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2"
        )
        self.btn_iniciar_backend.pack(side=tk.LEFT, padx=5)

        self.btn_detener_backend = tk.Button(
            botones_frame,
            text="⬛ Detener Backend",
            command=self.detener_backend,
            bg="#e74c3c",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2",
            state=tk.DISABLED
        )
        self.btn_detener_backend.pack(side=tk.LEFT, padx=5)

        tk.Button(
            botones_frame,
            text="🔄 Reiniciar Backend",
            command=self.reiniciar_backend,
            bg="#3498db",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=5)

        # Info
        info_frame = tk.Frame(frame, bg="#ecf0f1")
        info_frame.pack(fill=tk.X, padx=15, pady=5)

        tk.Label(
            info_frame,
            text="📁 Ruta:",
            font=("Segoe UI", 9),
            bg="#ecf0f1"
        ).pack(side=tk.LEFT)

        tk.Label(
            info_frame,
            text=self.ruta_backend,
            font=("Segoe UI", 9),
            bg="#ecf0f1",
            fg="#7f8c8d"
        ).pack(side=tk.LEFT, padx=5)

    def crear_seccion_frontend(self, parent):
        """Crea la sección de control del frontend"""
        frame = tk.LabelFrame(
            parent,
            text="🌐 FRONTEND - Servidor Web (Puerto 1111)",
            font=("Segoe UI", 12, "bold"),
            bg="#ecf0f1",
            fg="#2c3e50"
        )
        frame.pack(fill=tk.X, pady=10)

        # Estado
        estado_frame = tk.Frame(frame, bg="#ecf0f1")
        estado_frame.pack(fill=tk.X, padx=15, pady=10)

        tk.Label(
            estado_frame,
            text="Estado:",
            font=("Segoe UI", 10, "bold"),
            bg="#ecf0f1"
        ).pack(side=tk.LEFT)

        self.label_estado_frontend = tk.Label(
            estado_frame,
            text="⚫ DETENIDO",
            font=("Segoe UI", 10, "bold"),
            bg="#ecf0f1",
            fg="#e74c3c"
        )
        self.label_estado_frontend.pack(side=tk.LEFT, padx=10)

        # Botones
        botones_frame = tk.Frame(frame, bg="#ecf0f1")
        botones_frame.pack(fill=tk.X, padx=15, pady=10)

        self.btn_iniciar_frontend = tk.Button(
            botones_frame,
            text="▶ Iniciar Frontend",
            command=self.iniciar_frontend,
            bg="#27ae60",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2"
        )
        self.btn_iniciar_frontend.pack(side=tk.LEFT, padx=5)

        self.btn_detener_frontend = tk.Button(
            botones_frame,
            text="⬛ Detener Frontend",
            command=self.detener_frontend,
            bg="#e74c3c",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2",
            state=tk.DISABLED
        )
        self.btn_detener_frontend.pack(side=tk.LEFT, padx=5)

        tk.Button(
            botones_frame,
            text="🔄 Reiniciar Frontend",
            command=self.reiniciar_frontend,
            bg="#3498db",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=5)

        # Info
        info_frame = tk.Frame(frame, bg="#ecf0f1")
        info_frame.pack(fill=tk.X, padx=15, pady=5)

        tk.Label(
            info_frame,
            text="📁 Ruta:",
            font=("Segoe UI", 9),
            bg="#ecf0f1"
        ).pack(side=tk.LEFT)

        tk.Label(
            info_frame,
            text=self.ruta_frontend,
            font=("Segoe UI", 9),
            bg="#ecf0f1",
            fg="#7f8c8d"
        ).pack(side=tk.LEFT, padx=5)

    def crear_seccion_acciones(self, parent):
        """Crea la sección de acciones rápidas"""
        frame = tk.LabelFrame(
            parent,
            text="⚡ ACCIONES RÁPIDAS",
            font=("Segoe UI", 12, "bold"),
            bg="#ecf0f1",
            fg="#2c3e50"
        )
        frame.pack(fill=tk.X, pady=10)

        botones_frame = tk.Frame(frame, bg="#ecf0f1")
        botones_frame.pack(padx=15, pady=15)

        tk.Button(
            botones_frame,
            text="🚀 Iniciar Todo",
            command=self.iniciar_todo,
            bg="#9b59b6",
            fg="white",
            font=("Segoe UI", 11, "bold"),
            relief=tk.FLAT,
            padx=30,
            pady=12,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=10)

        tk.Button(
            botones_frame,
            text="⬛ Detener Todo",
            command=self.detener_todo,
            bg="#e67e22",
            fg="white",
            font=("Segoe UI", 11, "bold"),
            relief=tk.FLAT,
            padx=30,
            pady=12,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=10)

        tk.Button(
            botones_frame,
            text="🌐 Abrir Dashboard",
            command=self.abrir_dashboard,
            bg="#16a085",
            fg="white",
            font=("Segoe UI", 11, "bold"),
            relief=tk.FLAT,
            padx=30,
            pady=12,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=10)

        tk.Button(
            botones_frame,
            text="🗑️ Limpiar Logs",
            command=self.limpiar_logs,
            bg="#95a5a6",
            fg="white",
            font=("Segoe UI", 11, "bold"),
            relief=tk.FLAT,
            padx=30,
            pady=12,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=10)

    def crear_seccion_utilidades(self, parent):
        """Crea la sección de utilidades y scripts"""
        frame = tk.LabelFrame(
            parent,
            text="🔧 UTILIDADES Y SCRIPTS",
            font=("Segoe UI", 12, "bold"),
            bg="#ecf0f1",
            fg="#2c3e50"
        )
        frame.pack(fill=tk.X, pady=10)

        botones_frame = tk.Frame(frame, bg="#ecf0f1")
        botones_frame.pack(padx=15, pady=15)

        tk.Button(
            botones_frame,
            text="🔄 Migrar a Workflow",
            command=self.ejecutar_migracion_workflow,
            bg="#8e44ad",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=5)

        tk.Button(
            botones_frame,
            text="📊 Ver Estado Sistema",
            command=self.ver_estado_sistema,
            bg="#2980b9",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=5)

        tk.Button(
            botones_frame,
            text="📁 Abrir Carpeta Backend",
            command=lambda: os.startfile(self.ruta_backend),
            bg="#34495e",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=5)

        tk.Button(
            botones_frame,
            text="📁 Abrir Carpeta Frontend",
            command=lambda: os.startfile(self.ruta_frontend),
            bg="#34495e",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            relief=tk.FLAT,
            padx=20,
            pady=10,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=5)

    def crear_consola_logs(self, parent):
        """Crea la consola para mostrar logs"""
        frame = tk.LabelFrame(
            parent,
            text="📋 CONSOLA DE LOGS",
            font=("Segoe UI", 12, "bold"),
            bg="#ecf0f1",
            fg="#2c3e50"
        )
        frame.pack(fill=tk.BOTH, expand=True, pady=10)

        self.consola = scrolledtext.ScrolledText(
            frame,
            height=10,
            font=("Consolas", 9),
            bg="#2c3e50",
            fg="#ecf0f1",
            insertbackground="white",
            relief=tk.FLAT
        )
        self.consola.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        # Log inicial
        self.log("Panel de Control iniciado correctamente", "INFO")
        self.log(f"Ruta del proyecto: {self.ruta_proyecto}", "INFO")

    # ===== FUNCIONES DE BACKEND =====

    def iniciar_backend(self):
        """Inicia el servidor backend"""
        if self.backend_corriendo:
            self.log("Backend ya está corriendo", "WARNING")
            return

        try:
            self.log("Iniciando servidor backend...", "INFO")

            # Iniciar proceso en background
            self.proceso_backend = subprocess.Popen(
                ["node", "server.js"],
                cwd=self.ruta_backend,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
            )

            self.backend_corriendo = True
            self.actualizar_estado_backend(True)
            self.log("✅ Backend iniciado en http://localhost:1234", "SUCCESS")

            # Leer logs en thread separado
            threading.Thread(target=self.leer_logs_backend, daemon=True).start()

        except Exception as e:
            self.log(f"❌ Error al iniciar backend: {str(e)}", "ERROR")
            self.backend_corriendo = False
            self.actualizar_estado_backend(False)

    def detener_backend(self):
        """Detiene el servidor backend"""
        if not self.backend_corriendo:
            self.log("Backend no está corriendo", "WARNING")
            return

        try:
            self.log("Deteniendo servidor backend...", "INFO")

            if self.proceso_backend:
                self.proceso_backend.terminate()
                self.proceso_backend.wait(timeout=5)
                self.proceso_backend = None

            self.backend_corriendo = False
            self.actualizar_estado_backend(False)
            self.log("✅ Backend detenido correctamente", "SUCCESS")

        except Exception as e:
            self.log(f"❌ Error al detener backend: {str(e)}", "ERROR")

    def reiniciar_backend(self):
        """Reinicia el servidor backend"""
        self.log("Reiniciando backend...", "INFO")
        self.detener_backend()
        self.root.after(1000, self.iniciar_backend)  # Esperar 1 segundo antes de reiniciar

    # ===== FUNCIONES DE FRONTEND =====

    def iniciar_frontend(self):
        """Inicia el servidor frontend"""
        if self.frontend_corriendo:
            self.log("Frontend ya está corriendo", "WARNING")
            return

        try:
            self.log("Iniciando servidor frontend...", "INFO")

            # Usar http-server de Python
            self.proceso_frontend = subprocess.Popen(
                ["python", "-m", "http.server", "1111"],
                cwd=self.ruta_frontend,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
            )

            self.frontend_corriendo = True
            self.actualizar_estado_frontend(True)
            self.log("✅ Frontend iniciado en http://localhost:1111", "SUCCESS")

            # Leer logs en thread separado
            threading.Thread(target=self.leer_logs_frontend, daemon=True).start()

        except Exception as e:
            self.log(f"❌ Error al iniciar frontend: {str(e)}", "ERROR")
            self.frontend_corriendo = False
            self.actualizar_estado_frontend(False)

    def detener_frontend(self):
        """Detiene el servidor frontend"""
        if not self.frontend_corriendo:
            self.log("Frontend no está corriendo", "WARNING")
            return

        try:
            self.log("Deteniendo servidor frontend...", "INFO")

            if self.proceso_frontend:
                self.proceso_frontend.terminate()
                self.proceso_frontend.wait(timeout=5)
                self.proceso_frontend = None

            self.frontend_corriendo = False
            self.actualizar_estado_frontend(False)
            self.log("✅ Frontend detenido correctamente", "SUCCESS")

        except Exception as e:
            self.log(f"❌ Error al detener frontend: {str(e)}", "ERROR")

    def reiniciar_frontend(self):
        """Reinicia el servidor frontend"""
        self.log("Reiniciando frontend...", "INFO")
        self.detener_frontend()
        self.root.after(1000, self.iniciar_frontend)

    # ===== ACCIONES RÁPIDAS =====

    def iniciar_todo(self):
        """Inicia backend y frontend"""
        self.log("=== INICIANDO SISTEMA COMPLETO ===", "INFO")
        self.iniciar_backend()
        self.root.after(2000, self.iniciar_frontend)  # Esperar 2s para que backend inicie primero

    def detener_todo(self):
        """Detiene backend y frontend"""
        self.log("=== DETENIENDO SISTEMA COMPLETO ===", "INFO")
        self.detener_frontend()
        self.detener_backend()

    def abrir_dashboard(self):
        """Abre el dashboard en el navegador"""
        import webbrowser

        if not self.frontend_corriendo:
            self.log("⚠️ Frontend no está corriendo. Iniciándolo...", "WARNING")
            self.iniciar_frontend()
            self.root.after(3000, lambda: webbrowser.open("http://localhost:1111/admin/login.html"))
        else:
            webbrowser.open("http://localhost:1111/admin/login.html")
            self.log("🌐 Abriendo dashboard en navegador...", "INFO")

    def limpiar_logs(self):
        """Limpia la consola de logs"""
        self.consola.delete(1.0, tk.END)
        self.log("Logs limpiados", "INFO")

    # ===== FUNCIONES AUXILIARES =====

    def actualizar_estado_backend(self, corriendo):
        """Actualiza la UI del estado del backend"""
        if corriendo:
            self.label_estado_backend.config(text="🟢 CORRIENDO", fg="#27ae60")
            self.btn_iniciar_backend.config(state=tk.DISABLED)
            self.btn_detener_backend.config(state=tk.NORMAL)
        else:
            self.label_estado_backend.config(text="⚫ DETENIDO", fg="#e74c3c")
            self.btn_iniciar_backend.config(state=tk.NORMAL)
            self.btn_detener_backend.config(state=tk.DISABLED)

    def actualizar_estado_frontend(self, corriendo):
        """Actualiza la UI del estado del frontend"""
        if corriendo:
            self.label_estado_frontend.config(text="🟢 CORRIENDO", fg="#27ae60")
            self.btn_iniciar_frontend.config(state=tk.DISABLED)
            self.btn_detener_frontend.config(state=tk.NORMAL)
        else:
            self.label_estado_frontend.config(text="⚫ DETENIDO", fg="#e74c3c")
            self.btn_iniciar_frontend.config(state=tk.NORMAL)
            self.btn_detener_frontend.config(state=tk.DISABLED)

    def log(self, mensaje, tipo="INFO"):
        """Agrega un mensaje a la consola de logs"""
        timestamp = datetime.now().strftime("%H:%M:%S")

        # Colores según tipo
        colores = {
            "INFO": "#3498db",
            "SUCCESS": "#27ae60",
            "WARNING": "#f39c12",
            "ERROR": "#e74c3c"
        }

        self.consola.insert(tk.END, f"[{timestamp}] ", "timestamp")
        self.consola.insert(tk.END, f"[{tipo}] ", tipo)
        self.consola.insert(tk.END, f"{mensaje}\n")

        # Configurar tags de colores
        self.consola.tag_config("timestamp", foreground="#95a5a6")
        for tag, color in colores.items():
            self.consola.tag_config(tag, foreground=color, font=("Consolas", 9, "bold"))

        # Auto-scroll
        self.consola.see(tk.END)

    def leer_logs_backend(self):
        """Lee logs del proceso backend"""
        if self.proceso_backend and self.proceso_backend.stdout:
            for line in iter(self.proceso_backend.stdout.readline, b''):
                if line:
                    mensaje = line.decode('utf-8', errors='ignore').strip()
                    if mensaje:
                        self.log(f"[BACKEND] {mensaje}", "INFO")

    def leer_logs_frontend(self):
        """Lee logs del proceso frontend"""
        if self.proceso_frontend and self.proceso_frontend.stderr:
            for line in iter(self.proceso_frontend.stderr.readline, b''):
                if line:
                    mensaje = line.decode('utf-8', errors='ignore').strip()
                    if mensaje:
                        self.log(f"[FRONTEND] {mensaje}", "INFO")

    def verificar_estado_inicial(self):
        """Verifica si hay procesos corriendo al iniciar"""
        # Aquí podrías agregar lógica para detectar si los puertos ya están en uso
        self.log("Verificando estado de servicios...", "INFO")

    # ===== UTILIDADES =====

    def ejecutar_migracion_workflow(self):
        """Ejecuta el script de migración de workflow"""
        respuesta = messagebox.askyesno(
            "Confirmar Migración",
            "¿Estás seguro de ejecutar la migración al sistema de workflow?\n\n"
            "Esto agregará los campos de workflow a todos los analíticos.\n"
            "Se recomienda hacer un backup antes de continuar."
        )

        if not respuesta:
            self.log("Migración cancelada por el usuario", "WARNING")
            return

        try:
            self.log("=== INICIANDO MIGRACIÓN DE WORKFLOW ===", "INFO")
            self.log("Ejecutando script de migración...", "INFO")

            script_path = os.path.join(self.ruta_backend, "scripts", "migrar-workflow.js")

            if not os.path.exists(script_path):
                self.log(f"❌ Script no encontrado: {script_path}", "ERROR")
                return

            # Ejecutar script de migración
            resultado = subprocess.run(
                ["node", script_path],
                cwd=self.ruta_backend,
                capture_output=True,
                text=True,
                timeout=30
            )

            # Mostrar output del script
            if resultado.stdout:
                for linea in resultado.stdout.split('\n'):
                    if linea.strip():
                        self.log(linea.strip(), "INFO")

            if resultado.stderr:
                for linea in resultado.stderr.split('\n'):
                    if linea.strip():
                        self.log(linea.strip(), "WARNING")

            if resultado.returncode == 0:
                self.log("✅ Migración completada exitosamente", "SUCCESS")
                messagebox.showinfo(
                    "Éxito",
                    "La migración se completó correctamente.\n"
                    "Los analíticos ahora tienen el sistema de workflow."
                )
            else:
                self.log(f"❌ Migración falló con código: {resultado.returncode}", "ERROR")
                messagebox.showerror(
                    "Error",
                    "La migración falló. Revisa los logs para más detalles."
                )

        except subprocess.TimeoutExpired:
            self.log("❌ Migración excedió el tiempo límite", "ERROR")
        except Exception as e:
            self.log(f"❌ Error durante migración: {str(e)}", "ERROR")

    def ver_estado_sistema(self):
        """Muestra el estado completo del sistema"""
        import json

        self.log("=== ESTADO DEL SISTEMA ===", "INFO")

        # Verificar archivos de datos
        analiticos_path = os.path.join(self.ruta_proyecto, "analiticos.json")
        usuarios_path = os.path.join(self.ruta_backend, "data", "usuarios.json")

        try:
            # Analíticos
            if os.path.exists(analiticos_path):
                with open(analiticos_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    if 'data' in data:
                        analiticos = data['data']
                    else:
                        analiticos = data

                    total = len(analiticos)
                    con_workflow = sum(1 for a in analiticos if 'estadoWorkflow' in a)

                    self.log(f"📊 Analíticos totales: {total}", "INFO")
                    self.log(f"📊 Con workflow: {con_workflow}/{total}", "INFO")

                    if con_workflow > 0:
                        # Contar por estado de workflow
                        estados = {}
                        for a in analiticos:
                            if 'estadoWorkflow' in a:
                                estado = a['estadoWorkflow']
                                estados[estado] = estados.get(estado, 0) + 1

                        self.log("📊 Distribución por estado de workflow:", "INFO")
                        for estado, cantidad in estados.items():
                            self.log(f"   - {estado}: {cantidad}", "INFO")
                    else:
                        self.log("⚠️ Ningún analítico tiene workflow migrado", "WARNING")
                        self.log("💡 Ejecuta 'Migrar a Workflow' para actualizar", "INFO")
            else:
                self.log("❌ Archivo analiticos.json no encontrado", "ERROR")

            # Usuarios
            if os.path.exists(usuarios_path):
                with open(usuarios_path, 'r', encoding='utf-8') as f:
                    usuarios = json.load(f)
                    self.log(f"👥 Usuarios totales: {len(usuarios)}", "INFO")

                    # Contar por rol
                    roles = {}
                    for u in usuarios:
                        rol = u.get('rol', 'sin_rol')
                        roles[rol] = roles.get(rol, 0) + 1

                    for rol, cantidad in roles.items():
                        self.log(f"   - {rol}: {cantidad}", "INFO")
            else:
                self.log("❌ Archivo usuarios.json no encontrado", "ERROR")

            # Estado de servicios
            self.log("🔧 Estado de servicios:", "INFO")
            self.log(f"   - Backend: {'🟢 CORRIENDO' if self.backend_corriendo else '⚫ DETENIDO'}", "INFO")
            self.log(f"   - Frontend: {'🟢 CORRIENDO' if self.frontend_corriendo else '⚫ DETENIDO'}", "INFO")

        except json.JSONDecodeError as e:
            self.log(f"❌ Error al leer archivos JSON: {str(e)}", "ERROR")
        except Exception as e:
            self.log(f"❌ Error al verificar estado: {str(e)}", "ERROR")

    def cerrar_aplicacion(self):
        """Cierra la aplicación y todos los procesos"""
        if self.backend_corriendo or self.frontend_corriendo:
            respuesta = messagebox.askyesno(
                "Confirmar",
                "Hay servicios corriendo. ¿Deseas detenerlos y salir?"
            )
            if respuesta:
                self.detener_todo()
                self.root.after(1000, self.root.destroy)
        else:
            self.root.destroy()


# ===== MAIN =====

if __name__ == "__main__":
    root = tk.Tk()
    app = PanelControl(root)

    # Manejar cierre de ventana
    root.protocol("WM_DELETE_WINDOW", app.cerrar_aplicacion)

    root.mainloop()
