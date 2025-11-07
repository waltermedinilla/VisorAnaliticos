/**
 * auth-guard.js - Versión sin autenticación
 * Provee las funciones básicas para que los dashboards funcionen sin sistema de auth
 */

const Auth = {
  // Simular usuario actual (sin autenticación real)
  getCurrentUser() {
    return {
      id: 'admin',
      username: 'admin',
      nombre: 'Administrador',
      rol: 'control',
      escuelaId: null
    };
  },

  // Verificar si es control (siempre true ahora)
  isControl() {
    return true;
  },

  // Verificar si es escuela
  isEscuela() {
    return false;
  },

  // Verificar si es supervisión
  isSupervision() {
    return false;
  },

  // Verificar si tiene rol específico
  hasRole(rol) {
    return rol === 'control';
  },

  // Fetch con autenticación (sin token real)
  async fetchAuth(url, options = {}) {
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    return fetch(url, defaultOptions);
  },

  // Obtener token (retorna null siempre)
  getToken() {
    return null;
  },

  // Logout (redirige al index)
  logout() {
    window.location.href = 'index.html';
  }
};

// Función global de logout para botones
function logout() {
  window.location.href = 'index.html';
}

// No hacer nada en la carga, dejar que la página funcione normalmente
console.log('✅ Sistema sin autenticación cargado');
