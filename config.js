/**
 * ⚙️ Configuración de la Aplicación RIPSCloud
 * 
 * Este archivo contiene todas las configuraciones centralizadas.
 * Para cambiar entre entornos (desarrollo/producción), modifica las variables aquí.
 */

// Detectar el entorno actual
const ENV = {
  isDevelopment: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',
  isProduction: window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
};

// Configuración por entorno
const CONFIG = {
  // 🔧 DESARROLLO (localhost)
  development: {
    API_BASE_URL: 'https://rips-backend-181008808949.us-central1.run.app', // Usar producción incluso en local
    API_VERSION: 'v1',
    TIMEOUT: 30000,           // 30 segundos
    RETRY_ATTEMPTS: 3,
    DEBUG: true,
  },
  
  // 🚀 PRODUCCIÓN (servidor real)
  production: {
    API_BASE_URL: 'https://rips-backend-181008808949.us-central1.run.app',
    API_VERSION: 'v1',
    TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
    DEBUG: false,
  }
};

// Seleccionar configuración según entorno
const currentConfig = ENV.isDevelopment ? CONFIG.development : CONFIG.production;

// Exportar configuración global
window.AppConfig = {
  // URLs base
  API_BASE_URL: currentConfig.API_BASE_URL,
  API_URL: `${currentConfig.API_BASE_URL}/api/${currentConfig.API_VERSION}`,
  
  // Endpoints específicos
  ENDPOINTS: {
    // Autenticación
    LOGIN: '/auth/login',
    ME: '/auth/me',
    
    // Archivos
    FILES: '/files',
    FILE_BY_ID: (id) => `/files/${id}`,
    UPLOAD: '/upload',
    
    // Validación
    VALIDATE: '/validate',
    RESULTS: (fileId) => `/results/${fileId}`,
    
    // Admin (futuro)
    ADMIN_USERS: '/admin/users',
    ADMIN_STATS: '/admin/stats',
  },
  
  // Configuración de red
  TIMEOUT: currentConfig.TIMEOUT,
  RETRY_ATTEMPTS: currentConfig.RETRY_ATTEMPTS,
  
  // Features flags
  DEBUG: currentConfig.DEBUG,
  
  // Información del entorno
  ENV: ENV.isDevelopment ? 'development' : 'production',
};

// Log de configuración (solo en desarrollo)
if (window.AppConfig.DEBUG) {
  console.log('🔧 Configuración cargada:', {
    Entorno: window.AppConfig.ENV,
    API_URL: window.AppConfig.API_URL,
    Debug: window.AppConfig.DEBUG
  });
}

