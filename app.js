/**
 * RIPSCloud - Aplicación principal simplificada
 * Versión JavaScript para demostración
 */

// Función de alerta personalizada (NO USAR window.alert)
function showCustomAlert(message, type = 'error') {
  const colors = {
    error: '#dc2626',
    success: '#16a34a',
    warning: '#d97706',
    info: '#2563eb'
  };
  
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${colors[type]};
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    z-index: 10000;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 14px;
    max-width: 400px;
    word-wrap: break-word;
    animation: slideIn 0.3s ease-out;
  `;
  container.textContent = message;
  document.body.appendChild(container);
  
  setTimeout(() => {
    container.remove();
  }, 5000);
}

// Configuración global
window.ripsCloudApp = {
  currentUser: null,
  isAuthenticated: false
};

// Función para mostrar la página de login
function showLoginPage() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-blue-50">
      <div class="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
        <div class="text-center mb-6">
          <h1 class="text-3xl font-bold text-blue-800 mb-2">RIPSCloud</h1>
          <p class="text-gray-600">Validador de Archivos RIPS</p>
        </div>
        
        <form id="loginForm" class="space-y-4">
          <div>
            <label class="block text-gray-700 text-sm font-bold mb-2">Usuario</label>
            <input type="text" id="username" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="admin" required>
          </div>
          
          <div>
            <label class="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
            <input type="password" id="password" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="admin123" required>
          </div>
          
          <button type="submit" class="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition duration-150 ease-in-out">
            Iniciar Sesión
          </button>
        </form>
      </div>
    </div>
  `;
  
  // Manejar login
  document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const submitButton = e.target.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    
    // Deshabilitar botón y mostrar loading
    submitButton.disabled = true;
    submitButton.textContent = 'Conectando...';
    
    try {
      const loginUrl = window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.LOGIN;
      console.log('🔐 Configuración:', {
        API_BASE_URL: window.AppConfig.API_BASE_URL,
        API_URL: window.AppConfig.API_URL,
        ENDPOINT: window.AppConfig.ENDPOINTS.LOGIN,
        URL_COMPLETA: loginUrl
      });
      
      // Crear un AbortController para timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 segundos timeout
      
      // Llamar al backend real
      const response = await fetch(loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      const data = await response.json();
      
      if (response.ok && data.access_token) {
        // Login exitoso
        localStorage.setItem('ripscloud_token', data.access_token);
        localStorage.setItem('ripscloud_user', JSON.stringify({ username }));
        
        window.ripsCloudApp.currentUser = { username };
        window.ripsCloudApp.isAuthenticated = true;
        
        submitButton.textContent = '✅ Exitoso';
        showCustomAlert('¡Bienvenido!', 'success');
        setTimeout(() => showDashboard(), 500);
      } else {
        // Login fallido
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
        showCustomAlert(data.detail || 'Credenciales incorrectas', 'error');
      }
    } catch (error) {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
      
      if (error.name === 'AbortError') {
        console.error('⏱️ Timeout:', error);
        showCustomAlert('El servidor tardó demasiado en responder. Verifica tu conexión o intenta más tarde.', 'error');
      } else {
        console.error('❌ Error de conexión:', error);
        showCustomAlert('Error de conexión con el servidor. Verifica que el backend esté ejecutándose en: ' + window.AppConfig.API_URL, 'error');
      }
    }
  });
}

// Función para mostrar el dashboard
async function showDashboard() {
  const app = document.getElementById('app');
  
  // Mostrar loading inicial
  app.innerHTML = `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-blue-800 p-4 shadow-md">
        <div class="flex justify-between items-center">
          <div class="flex items-center">
            <h1 class="text-white text-2xl font-bold">RIPSCloud</h1>
            <div class="ml-6 space-x-4">
              <button onclick="showDashboard()" class="text-white font-bold">Dashboard</button>
              <button onclick="showUpload()" class="text-blue-200 hover:text-white">Cargar RIPS</button>
              <button onclick="showHistory()" class="text-blue-200 hover:text-white">Historial</button>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-white">Hola, ${window.ripsCloudApp.currentUser.username}</span>
            <button onclick="logout()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Cerrar Sesión</button>
          </div>
        </div>
      </nav>
      
      <div class="container mx-auto p-8">
        <div class="bg-white rounded-lg shadow-lg p-8">
          <h2 class="text-3xl font-bold text-blue-800 mb-6">Dashboard RIPSCloud</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="bg-blue-50 p-6 rounded-lg animate-pulse">
              <div class="h-4 bg-blue-200 rounded mb-2"></div>
              <div class="h-8 bg-blue-300 rounded"></div>
            </div>
            <div class="bg-green-50 p-6 rounded-lg animate-pulse">
              <div class="h-4 bg-green-200 rounded mb-2"></div>
              <div class="h-8 bg-green-300 rounded"></div>
            </div>
            <div class="bg-red-50 p-6 rounded-lg animate-pulse">
              <div class="h-4 bg-red-200 rounded mb-2"></div>
              <div class="h-8 bg-red-300 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  try {
    // Obtener lista de archivos del usuario para calcular estadísticas
    const token = localStorage.getItem('ripscloud_token');
    const response = await fetch(window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.FILES, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Error obteniendo archivos');
    }
    
    const data = await response.json();
    
    // El backend puede devolver un objeto con paginación o un array directo
    const files = Array.isArray(data) ? data : (data.items || data.files || []);
    
    // Calcular estadísticas desde los archivos
    const stats = {
      total_files: files.length,
      completed_validations: files.filter(f => f.status === 'validated').length,
      failed_validations: files.filter(f => f.status === 'error').length
    };
    
    // Renderizar con datos reales
    app.innerHTML = `
      <div class="min-h-screen bg-gray-50">
        <nav class="bg-blue-800 p-4 shadow-md">
          <div class="flex justify-between items-center">
            <div class="flex items-center">
              <h1 class="text-white text-2xl font-bold">RIPSCloud</h1>
              <div class="ml-6 space-x-4">
                <button onclick="showDashboard()" class="text-white font-bold">Dashboard</button>
                <button onclick="showUpload()" class="text-blue-200 hover:text-white">Cargar RIPS</button>
                <button onclick="showHistory()" class="text-blue-200 hover:text-white">Historial</button>
              </div>
            </div>
            <div class="flex items-center space-x-4">
              <span class="text-white">Hola, ${window.ripsCloudApp.currentUser.username}</span>
              <button onclick="logout()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Cerrar Sesión</button>
            </div>
          </div>
        </nav>
        
        <div class="container mx-auto p-8">
          <div class="bg-white rounded-lg shadow-lg p-8">
            <h2 class="text-3xl font-bold text-blue-800 mb-6">Dashboard RIPSCloud</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div class="bg-blue-50 p-6 rounded-lg">
                <h3 class="text-xl font-semibold text-blue-800 mb-2">Archivos Procesados</h3>
                <p class="text-3xl font-bold text-blue-600">${stats.total_files || 0}</p>
              </div>
              <div class="bg-green-50 p-6 rounded-lg">
                <h3 class="text-xl font-semibold text-green-800 mb-2">Validaciones Exitosas</h3>
                <p class="text-3xl font-bold text-green-600">${stats.completed_validations || 0}</p>
              </div>
              <div class="bg-red-50 p-6 rounded-lg">
                <h3 class="text-xl font-semibold text-red-800 mb-2">Archivos con Errores</h3>
                <p class="text-3xl font-bold text-red-600">${stats.failed_validations || 0}</p>
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition duration-150">
                <h3 class="text-2xl font-semibold text-blue-600 mb-3">Cargar Nuevos RIPS</h3>
                <p class="text-gray-600 mb-4">Sube tus archivos RIPS para una validación rápida y precisa.</p>
                <button onclick="showUpload()" class="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">
                  Ir a Cargar RIPS
                </button>
              </div>
              <div class="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition duration-150">
                <h3 class="text-2xl font-semibold text-blue-600 mb-3">Ver Historial</h3>
                <p class="text-gray-600 mb-4">Revisa el estado y los resultados de tus validaciones anteriores.</p>
                <button onclick="showHistory()" class="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg">
                  Ver Historial
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error cargando dashboard:', error);
    showCustomAlert('No se pudieron cargar las estadísticas del dashboard', 'warning');
    
    // Mostrar dashboard con datos por defecto
    app.innerHTML = `
      <div class="min-h-screen bg-gray-50">
        <nav class="bg-blue-800 p-4 shadow-md">
          <div class="flex justify-between items-center">
            <div class="flex items-center">
              <h1 class="text-white text-2xl font-bold">RIPSCloud</h1>
              <div class="ml-6 space-x-4">
                <button onclick="showDashboard()" class="text-white font-bold">Dashboard</button>
                <button onclick="showUpload()" class="text-blue-200 hover:text-white">Cargar RIPS</button>
                <button onclick="showHistory()" class="text-blue-200 hover:text-white">Historial</button>
              </div>
            </div>
            <div class="flex items-center space-x-4">
              <span class="text-white">Hola, ${window.ripsCloudApp.currentUser.username}</span>
              <button onclick="logout()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Cerrar Sesión</button>
            </div>
          </div>
        </nav>
        
        <div class="container mx-auto p-8">
          <div class="bg-white rounded-lg shadow-lg p-8">
            <h2 class="text-3xl font-bold text-blue-800 mb-6">Dashboard RIPSCloud</h2>
            
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p class="text-yellow-800">⚠️ No se pudieron cargar las estadísticas del servidor</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition duration-150">
                <h3 class="text-2xl font-semibold text-blue-600 mb-3">Cargar Nuevos RIPS</h3>
                <p class="text-gray-600 mb-4">Sube tus archivos RIPS para una validación rápida y precisa.</p>
                <button onclick="showUpload()" class="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">
                  Ir a Cargar RIPS
                </button>
              </div>
              <div class="p-6 border border-gray-200 rounded-lg hover:shadow-lg transition duration-150">
                <h3 class="text-2xl font-semibold text-blue-600 mb-3">Ver Historial</h3>
                <p class="text-gray-600 mb-4">Revisa el estado y los resultados de tus validaciones anteriores.</p>
                <button onclick="showHistory()" class="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg">
                  Ver Historial
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

// Función para mostrar la página de carga
function showUpload() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen bg-gray-50">
      <!-- Navbar -->
      <nav class="bg-blue-800 p-4 shadow-md">
        <div class="flex justify-between items-center">
          <div class="flex items-center">
            <h1 class="text-white text-2xl font-bold">RIPSCloud</h1>
            <div class="ml-6 space-x-4">
              <button onclick="showDashboard()" class="text-blue-200 hover:text-white">Dashboard</button>
              <button onclick="showUpload()" class="text-white font-bold">Cargar RIPS</button>
              <button onclick="showHistory()" class="text-blue-200 hover:text-white">Historial</button>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-white">Hola, ${window.ripsCloudApp.currentUser.username}</span>
            <button onclick="logout()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Cerrar Sesión</button>
          </div>
        </div>
      </nav>
      
      <!-- Contenido principal -->
      <div class="container mx-auto p-8">
        <div class="bg-white rounded-lg shadow-lg p-8">
          <h2 class="text-3xl font-bold text-blue-800 mb-6">Cargar Archivos RIPS</h2>
          
          <!-- Área de carga -->
          <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center" id="dropZone">
            <div class="mb-4">
              <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
            <p class="text-gray-600 mb-4">Arrastra y suelta tus archivos RIPS aquí o haz clic para seleccionar</p>
            <input type="file" id="fileInput" class="hidden" accept=".json,.txt,.zip" multiple>
            <button onclick="selectFiles()" class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">
              Seleccionar Archivos
            </button>
            <p class="text-sm text-gray-500 mt-2">Formatos soportados: <strong>JSON, TXT, ZIP</strong> (máx. 20MB por archivo)</p>
          </div>
          
          <!-- Lista de archivos seleccionados -->
          <div id="fileList" class="mt-6 hidden">
            <h3 class="text-lg font-semibold text-blue-800 mb-4">Archivos Seleccionados:</h3>
            <div id="fileItems" class="space-y-2"></div>
            <div class="mt-4 flex space-x-4">
              <button onclick="validateAllFiles()" class="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg">
                Validar Archivos
              </button>
              <button onclick="clearFileList()" class="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg">
                Limpiar Lista
              </button>
            </div>
          </div>
          
          <!-- Resultados de validación -->
          <div id="validationResults" class="mt-6 hidden">
            <h3 class="text-xl font-semibold text-blue-800 mb-4">Resultados de Validación</h3>
            <div id="resultsContainer"></div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // Configurar drag and drop
  setupDragAndDrop();
  
  // Manejar selección de archivos
  document.getElementById('fileInput').addEventListener('change', function(e) {
    handleFileSelection(e.target.files);
  });
}

// Función para mostrar el historial
async function showHistory() {
  const app = document.getElementById('app');
  
  // Mostrar loading inicial
  app.innerHTML = `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-blue-800 p-4 shadow-md">
        <div class="flex justify-between items-center">
          <div class="flex items-center">
            <h1 class="text-white text-2xl font-bold">RIPSCloud</h1>
            <div class="ml-6 space-x-4">
              <button onclick="showDashboard()" class="text-blue-200 hover:text-white">Dashboard</button>
              <button onclick="showUpload()" class="text-blue-200 hover:text-white">Cargar RIPS</button>
              <button onclick="showHistory()" class="text-white font-bold">Historial</button>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-white">Hola, ${window.ripsCloudApp.currentUser.username}</span>
            <button onclick="logout()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Cerrar Sesión</button>
          </div>
        </div>
      </nav>
      
      <div class="container mx-auto p-8">
        <div class="bg-white rounded-lg shadow-lg p-8">
          <h2 class="text-3xl font-bold text-blue-800 mb-6">Historial de Validaciones</h2>
          <div class="flex justify-center items-center py-8">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p class="ml-4 text-gray-600">Cargando historial...</p>
          </div>
        </div>
      </div>
    </div>
  `;
  
  try {
    // Obtener archivos del backend
    const token = localStorage.getItem('ripscloud_token');
    const response = await fetch(window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.FILES, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Error obteniendo archivos');
    }
    
    const data = await response.json();
    
    // El backend puede devolver un objeto con paginación o un array directo
    let files = Array.isArray(data) ? data : (data.items || data.files || []);
    
    // Ordenar archivos por fecha (más reciente primero - DESC)
    files = files.sort((a, b) => {
      const dateA = new Date(a.created_at || a.uploaded_at || 0);
      const dateB = new Date(b.created_at || b.uploaded_at || 0);
      return dateB - dateA; // Descendente (más reciente primero)
    });
    
    // Renderizar con datos reales
    const filesHTML = files.length > 0 ? files.map(file => {
      const statusInfo = getFileStatusInfo(file.status);
      // El backend usa 'created_at', no 'uploaded_at'
      const uploadDate = new Date(file.created_at || file.uploaded_at).toLocaleString('es-ES');
      
      return `
        <tr>
          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${file.filename || file.original_filename}</td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${uploadDate}</td>
          <td class="px-6 py-4 whitespace-nowrap">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.class}">
              ${statusInfo.text}
            </span>
          </td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${file.error_count || 0}</td>
          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
            <button onclick="viewFileResults(${file.id})" class="text-blue-600 hover:text-blue-900">Ver</button>
            <button onclick="deleteFileConfirm(${file.id}, '${file.filename.replace(/'/g, "\\'")}')" class="text-red-600 hover:text-red-900">Eliminar</button>
          </td>
        </tr>
      `;
    }).join('') : `
      <tr>
        <td colspan="5" class="px-6 py-8 text-center text-gray-500">
          <p class="mb-2">No hay archivos en el historial</p>
          <button onclick="showUpload()" class="text-blue-600 hover:text-blue-900 font-medium">Cargar primer archivo</button>
        </td>
      </tr>
    `;
    
    app.innerHTML = `
      <div class="min-h-screen bg-gray-50">
        <nav class="bg-blue-800 p-4 shadow-md">
          <div class="flex justify-between items-center">
            <div class="flex items-center">
              <h1 class="text-white text-2xl font-bold">RIPSCloud</h1>
              <div class="ml-6 space-x-4">
                <button onclick="showDashboard()" class="text-blue-200 hover:text-white">Dashboard</button>
                <button onclick="showUpload()" class="text-blue-200 hover:text-white">Cargar RIPS</button>
                <button onclick="showHistory()" class="text-white font-bold">Historial</button>
              </div>
            </div>
            <div class="flex items-center space-x-4">
              <span class="text-white">Hola, ${window.ripsCloudApp.currentUser.username}</span>
              <button onclick="logout()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Cerrar Sesión</button>
            </div>
          </div>
        </nav>
        
        <div class="container mx-auto p-8">
          <div class="bg-white rounded-lg shadow-lg p-8">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-3xl font-bold text-blue-800">Historial de Validaciones</h2>
              <button onclick="showHistory()" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
                Actualizar
              </button>
            </div>
            
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Archivo</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha <span class="ml-1 text-gray-400" title="Ordenado: más reciente primero">↓</span>
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Errores</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  ${filesHTML}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Error cargando historial:', error);
    showCustomAlert('No se pudo cargar el historial de archivos', 'error');
    
    // Mostrar mensaje de error
    app.innerHTML = `
      <div class="min-h-screen bg-gray-50">
        <nav class="bg-blue-800 p-4 shadow-md">
          <div class="flex justify-between items-center">
            <div class="flex items-center">
              <h1 class="text-white text-2xl font-bold">RIPSCloud</h1>
              <div class="ml-6 space-x-4">
                <button onclick="showDashboard()" class="text-blue-200 hover:text-white">Dashboard</button>
                <button onclick="showUpload()" class="text-blue-200 hover:text-white">Cargar RIPS</button>
                <button onclick="showHistory()" class="text-white font-bold">Historial</button>
              </div>
            </div>
            <div class="flex items-center space-x-4">
              <span class="text-white">Hola, ${window.ripsCloudApp.currentUser.username}</span>
              <button onclick="logout()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Cerrar Sesión</button>
            </div>
          </div>
        </nav>
        
        <div class="container mx-auto p-8">
          <div class="bg-white rounded-lg shadow-lg p-8">
            <h2 class="text-3xl font-bold text-blue-800 mb-6">Historial de Validaciones</h2>
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
              <p class="text-red-800">❌ Error al cargar el historial. Verifica que el backend esté ejecutándose.</p>
              <button onclick="showHistory()" class="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg">
                Reintentar
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

// Función auxiliar para obtener información de estado
function getFileStatusInfo(status) {
  const statusMap = {
    'uploaded': { text: 'Cargado', class: 'bg-blue-100 text-blue-800' },
    'pending': { text: 'Pendiente', class: 'bg-yellow-100 text-yellow-800' },
    'validated': { text: 'Validado', class: 'bg-green-100 text-green-800' },
    'error': { text: 'Con errores', class: 'bg-red-100 text-red-800' },
    'processing': { text: 'Procesando', class: 'bg-purple-100 text-purple-800' }
  };
  return statusMap[status] || { text: status, class: 'bg-gray-100 text-gray-800' };
}

// Función para ver resultados de un archivo
async function viewFileResults(fileId) {
  try {
    const token = localStorage.getItem('ripscloud_token');
    const response = await fetch(window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.RESULTS(fileId), {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Error obteniendo resultados');
    }
    
    const results = await response.json();
    
    // Mostrar modal con detalles completos
    showResultsModal(results);
  } catch (error) {
    console.error('Error obteniendo resultados:', error);
    showCustomAlert('No se pudieron cargar los resultados del archivo', 'error');
  }
}

// Función para mostrar modal con resultados detallados
function showResultsModal(results) {
  const modal = document.createElement('div');
  modal.id = 'resultsModal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4';
  modal.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
  
  // Procesar errores
  const errors = results.validations || [];
  const backendErrors = results.errores || [];
  const dataInserted = results.data_inserted || {};
  const totalInserted = Object.values(dataInserted).reduce((sum, val) => sum + val, 0);
  
  // Función para traducir estados
  const translateStatus = (status) => {
    const statusMap = {
      'uploaded': 'Subido',
      'processing': 'Procesando',
      'validated': 'Validado',
      'error': 'Error',
      'completed': 'Completado',
      'pending': 'Pendiente'
    };
    return statusMap[status] || status;
  };
  
  // Función para traducir nombres de tablas
  const translateTableName = (name) => {
    const tableMap = {
      'usuarios': 'Usuarios',
      'consultas': 'Consultas',
      'procedimientos': 'Procedimientos',
      'medicamentos': 'Medicamentos',
      'otros_servicios': 'Otros Servicios',
      'urgencias': 'Urgencias',
      'hospitalizaciones': 'Hospitalizaciones',
      'recien_nacidos': 'Recién Nacidos',
      'facturacion': 'Facturación',
      'ajustes': 'Ajustes',
      'control': 'Control'
    };
    return tableMap[name] || name;
  };
  
  modal.innerHTML = `
    <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
      <!-- Header -->
      <div class="px-6 py-4 border-b-2 bg-gray-100">
        <div class="flex items-center justify-between">
          <h3 class="text-xl font-bold text-gray-900">📊 Detalles Completos del Archivo</h3>
          <button onclick="closeResultsModal()" class="text-gray-500 hover:text-gray-700 text-2xl font-bold">×</button>
        </div>
      </div>
      
      <!-- Content -->
      <div class="p-6 overflow-y-auto" style="max-height: calc(90vh - 140px);">
        
        <!-- Información General -->
        <div class="mb-6 p-4 rounded-lg border-2 bg-green-50 border-green-400">
          <h4 class="font-bold mb-3 text-lg text-green-900">✅ Información General</h4>
          <div class="grid grid-cols-2 gap-3 text-sm text-gray-900">
            <div><strong class="text-gray-700">Archivo:</strong> ${results.filename || 'N/A'}</div>
            <div><strong class="text-gray-700">Estado:</strong> <span class="px-2 py-1 rounded font-medium bg-green-200 text-green-900">${translateStatus(results.status) || 'N/A'}</span></div>
            <div><strong class="text-gray-700">ID Archivo:</strong> ${results.file_id || 'N/A'}</div>
            <div><strong class="text-gray-700">Registros insertados:</strong> <strong style="color: ${totalInserted > 0 ? '#15803d' : '#dc2626'};">${totalInserted}</strong></div>
          </div>
        </div>
        
        ${totalInserted > 0 ? `
        <!-- Datos Insertados por Tabla -->
        <div class="mb-6 p-4 rounded-lg border-2 bg-green-50 border-green-400">
          <h4 class="font-bold mb-3 text-lg text-green-900">📥 Datos Insertados por Tabla</h4>
          <div class="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
            ${Object.entries(dataInserted).filter(([key, val]) => val > 0).map(([key, val]) => `
              <div class="flex items-center justify-between p-3 rounded border bg-white border-green-300">
                <span class="text-gray-900 font-medium">${translateTableName(key)}:</span>
                <strong class="text-green-700 text-lg">${val}</strong>
              </div>
            `).join('')}
          </div>
        </div>
        ` : ''}
        
        ${backendErrors.length > 0 ? `
        <!-- Errores del Backend -->
        <div class="mb-6 p-4 rounded-lg border-2 bg-yellow-50 border-yellow-400">
          <h4 class="font-bold mb-3 text-lg text-yellow-900">⚠️ Advertencias de la Base de Datos (${backendErrors.length})</h4>
          <div class="space-y-2" style="max-height: 400px; overflow-y: auto;">
            ${backendErrors.map((error, index) => {
              let errorEs = error
                .replace("Could not find the", "No se encontró la columna")
                .replace("column of", "en la tabla")
                .replace("in the schema cache", "")
                .replace("Error insertando", "❌ Error al insertar");
              
              return `
                <div class="p-3 rounded border bg-white border-yellow-300">
                  <div class="flex items-start">
                    <span class="font-bold mr-2 text-yellow-700">${index + 1}.</span>
                    <span class="text-gray-900">${errorEs}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="mt-3 text-center">
            <p class="text-sm text-yellow-700 font-medium">Total de advertencias: ${backendErrors.length}</p>
          </div>
        </div>
        ` : ''}
        
        ${errors.length > 0 ? `
        <!-- Errores de Validación -->
        <div class="mb-6 p-4 rounded-lg border-2 bg-red-50 border-red-400">
          <h4 class="font-bold mb-3 text-lg text-red-900">❌ Errores de Validación (${errors.length})</h4>
          <div class="space-y-2" style="max-height: 500px; overflow-y: auto;">
            ${errors.map((error, index) => {
              let errorMessage = error.message || error.error_message || error.error || error;
              // Traducir mensajes comunes
              if (typeof errorMessage === 'string') {
                errorMessage = errorMessage
                  .replace(/Incorrect format/i, 'Formato incorrecto')
                  .replace(/must use/i, 'debe usar')
                  .replace(/field separator/i, 'separador de campos')
                  .replace(/Invalid format/i, 'Formato inválido')
                  .replace(/Missing required/i, 'Falta campo requerido')
                  .replace(/Unexpected UTF-8 BOM/i, 'Marca de orden de bytes UTF-8 inesperada')
                  .replace(/decode using utf-8-sig/i, 'decodificar usando utf-8-sig');
              }
              
              return `
              <div class="p-3 rounded border bg-white border-red-300">
                <div class="flex items-start">
                  <span class="font-bold mr-2 text-red-700" style="min-width: 30px;">${index + 1}.</span>
                  <div class="flex-1">
                    <p class="text-gray-900"><strong class="text-red-900">Línea ${error.line_number || error.line || 'N/A'}:</strong> ${errorMessage}</p>
                    ${error.field || error.field_name ? `<p class="text-sm mt-1 text-red-700"><strong>Campo:</strong> ${error.field || error.field_name}</p>` : ''}
                  </div>
                </div>
              </div>
            `;
            }).join('')}
          </div>
          <div class="mt-3 text-center">
            <p class="text-sm text-red-700 font-medium">Total de errores: ${errors.length}</p>
          </div>
        </div>
        ` : ''}
        
        ${backendErrors.length === 0 && errors.length === 0 ? `
        <!-- Sin Errores -->
        <div class="p-6 text-center rounded-lg bg-green-50 border-2 border-green-400">
          <div class="text-6xl mb-3">✅</div>
          <h4 class="text-xl font-bold mb-2 text-green-900">¡Todo perfecto!</h4>
          <p class="text-green-800">El archivo fue procesado sin errores ni advertencias.</p>
        </div>
        ` : ''}
      </div>
      
      <!-- Footer -->
      <div class="px-6 py-4 border-t-2 bg-gray-100">
        <div class="flex justify-end gap-3">
          <button onclick="closeResultsModal()" class="px-4 py-2 rounded-lg font-medium bg-gray-600 text-white hover:bg-gray-700">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Cerrar con ESC
  document.addEventListener('keydown', function closeOnEsc(e) {
    if (e.key === 'Escape') {
      closeResultsModal();
      document.removeEventListener('keydown', closeOnEsc);
    }
  });
  
  // Cerrar al hacer clic fuera del modal
  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      closeResultsModal();
    }
  });
}

// Función para cerrar el modal de resultados
function closeResultsModal() {
  const modal = document.getElementById('resultsModal');
  if (modal) {
    modal.remove();
  }
}

// Función para confirmar eliminación de archivo
async function deleteFileConfirm(fileId, filename) {
  if (confirm(`¿Estás seguro de que quieres eliminar el archivo "${filename}"?`)) {
    try {
      const token = localStorage.getItem('ripscloud_token');
      const response = await fetch(window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.FILE_BY_ID(fileId), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Error eliminando archivo');
      }
      
      showCustomAlert(`Archivo "${filename}" eliminado exitosamente`, 'success');
      // Recargar historial
      setTimeout(() => showHistory(), 1000);
    } catch (error) {
      console.error('Error eliminando archivo:', error);
      showCustomAlert('No se pudo eliminar el archivo', 'error');
    }
  }
}

// Función para validar archivo
function validateFile() {
  document.getElementById('validationResults').classList.remove('hidden');
  // Simular validación
  setTimeout(() => {
    showCustomAlert('Validación completada exitosamente', 'success');
  }, 1000);
}

// Función para cerrar sesión
function logout() {
  window.ripsCloudApp.currentUser = null;
  window.ripsCloudApp.isAuthenticated = false;
  showLoginPage();
}

// Variables globales para manejo de archivos
let selectedFiles = [];

// Función para seleccionar archivos
function selectFiles() {
  document.getElementById('fileInput').click();
}

// Función para configurar drag and drop
function setupDragAndDrop() {
  const dropZone = document.getElementById('dropZone');
  
  dropZone.addEventListener('dragover', function(e) {
    e.preventDefault();
    dropZone.classList.add('border-blue-500', 'bg-blue-50');
  });
  
  dropZone.addEventListener('dragleave', function(e) {
    e.preventDefault();
    dropZone.classList.remove('border-blue-500', 'bg-blue-50');
  });
  
  dropZone.addEventListener('drop', function(e) {
    e.preventDefault();
    dropZone.classList.remove('border-blue-500', 'bg-blue-50');
    handleFileSelection(e.dataTransfer.files);
  });
  
  // Solo permitir click en el área de drop, no en el botón
  dropZone.addEventListener('click', function(e) {
    // Evitar que se active si se hace click en el botón
    if (e.target.tagName !== 'BUTTON') {
      selectFiles();
    }
  });
}

// Función para manejar selección de archivos
function handleFileSelection(files) {
  const newFiles = Array.from(files);
  
  // Agregar nuevos archivos a la lista, evitando duplicados
  newFiles.forEach(newFile => {
    // Verificar si el archivo ya existe (por nombre y tamaño)
    const exists = selectedFiles.some(existingFile => 
      existingFile.name === newFile.name && existingFile.size === newFile.size
    );
    
    if (!exists) {
      selectedFiles.push(newFile);
    }
  });
  
  updateFileList();
}

// Función para actualizar la lista de archivos
function updateFileList() {
  const fileList = document.getElementById('fileList');
  const fileItems = document.getElementById('fileItems');
  
  if (selectedFiles.length === 0) {
    fileList.classList.add('hidden');
    return;
  }
  
  fileList.classList.remove('hidden');
  fileItems.innerHTML = '';
  
  selectedFiles.forEach((file, index) => {
    const fileItem = document.createElement('div');
    fileItem.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg';
    fileItem.innerHTML = `
      <div class="flex items-center">
        <svg class="h-5 w-5 text-blue-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"></path>
        </svg>
        <div>
          <p class="font-medium text-gray-900">${file.name}</p>
          <p class="text-sm text-gray-500">${(file.size / 1024 / 1024).toFixed(2)} MB</p>
        </div>
      </div>
      <button onclick="removeFile(${index})" class="text-red-500 hover:text-red-700">
        <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
        </svg>
      </button>
    `;
    fileItems.appendChild(fileItem);
  });
}

// Función para remover archivo de la lista
function removeFile(index) {
  selectedFiles.splice(index, 1);
  updateFileList();
}

// Función para limpiar lista de archivos
function clearFileList() {
  selectedFiles = [];
  updateFileList();
  document.getElementById('validationResults').classList.add('hidden');
}

// Función para validar todos los archivos
async function validateAllFiles() {
  if (selectedFiles.length === 0) {
    showCustomAlert('Por favor, selecciona al menos un archivo para validar.', 'warning');
    return;
  }
  
  // Mostrar cuadro de diálogo de procesamiento
  showProcessingDialog();
  
  try {
    const token = localStorage.getItem('ripscloud_token');
    const uploadResults = [];
    
    // Subir todos los archivos primero
    for (const file of selectedFiles) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        
        const uploadResponse = await fetch(window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.UPLOAD, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        
        if (!uploadResponse.ok) {
          const errorData = await uploadResponse.json().catch(() => ({}));
          throw new Error(errorData.detail || 'Error subiendo archivo');
        }
        
        const uploadData = await uploadResponse.json();
        console.log('📤 Upload Response:', uploadData); // Debug
        uploadResults.push({ file, success: true, data: uploadData });
        
        // Validar el archivo recién subido
        try {
          // Verificar que tenemos el file_id
          if (!uploadData.file_id) {
            console.error('❌ No se recibió file_id del servidor. Response:', uploadData);
            throw new Error('No se recibió file_id del servidor');
          }
          
          console.log('🔍 Validando archivo con file_id:', uploadData.file_id); // Debug
          
          const validateResponse = await fetch(window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.VALIDATE, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              file_id: uploadData.file_id,
              validation_types: ['deterministic']
            })
          });
          
          if (validateResponse.ok) {
            const validationData = await validateResponse.json();
            console.log('✅ Validación Response:', validationData); // Debug
            
            // Obtener los detalles de los errores desde /results/{file_id}
            if (validationData.errors > 0 || validationData.warnings > 0) {
              try {
                const resultsResponse = await fetch(
                  window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.RESULTS(uploadData.file_id),
                  {
                    method: 'GET',
                    headers: {
                      'Authorization': `Bearer ${token}`
                    }
                  }
                );
                
                if (resultsResponse.ok) {
                  const resultsData = await resultsResponse.json();
                  console.log('📋 Detalles de validación:', resultsData); // Debug
                  // Agregar los detalles como array de errores para compatibilidad con la UI
                  validationData.errors = resultsData.validations.map(v => ({
                    message: v.error_message,
                    line: v.line_number,
                    field: v.field_name,
                    status: v.status
                  }));
                }
              } catch (e) {
                console.error('Error obteniendo detalles:', e);
              }
            }
            
            uploadResults[uploadResults.length - 1].validation = validationData;
          } else {
            // Error en la validación (422 u otro)
            const errorData = await validateResponse.json().catch(() => ({}));
            console.error(`❌ Error validando archivo ${file.name}:`, errorData);
            
            // Extraer el mensaje: puede estar en 'msg', 'message', o 'detail'
            let errorMessage = errorData.msg || errorData.message || errorData.detail;
            
            // Si detail es un array (errores de validación de FastAPI)
            if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
              errorMessage = errorData.detail[0].msg || errorData.detail[0].message;
            }
            
            uploadResults[uploadResults.length - 1].validationError = {
              status: validateResponse.status,
              message: errorMessage || `Error ${validateResponse.status}: No se pudo validar el archivo`,
              fullError: errorData  // Guardamos el error completo para debugging si es necesario
            };
          }
        } catch (validationError) {
          console.error(`❌ Excepción al validar ${file.name}:`, validationError);
          uploadResults[uploadResults.length - 1].validationError = {
            status: 'error',
            message: validationError.message || 'Error desconocido al validar'
          };
        }
      } catch (error) {
        console.error(`Error procesando ${file.name}:`, error);
        uploadResults.push({ file, success: false, error: error.message });
      }
    }
    
    hideProcessingDialog();
    displayValidationResults(uploadResults);
    
    // Mostrar resumen
    const successCount = uploadResults.filter(r => r.success && !r.validationError).length;
    const validationErrorCount = uploadResults.filter(r => r.validationError).length;
    const uploadFailCount = uploadResults.filter(r => !r.success).length;
    
    // Mostrar alerta según los resultados
    if (uploadFailCount > 0) {
      showCustomAlert(`❌ ${uploadFailCount} archivo(s) no se pudieron subir al servidor`, 'error');
    } else if (validationErrorCount > 0) {
      showCustomAlert(`⚠️ ${validationErrorCount} archivo(s) subidos pero con errores de validación. Revisa los detalles abajo.`, 'warning');
    } else if (successCount > 0) {
      showCustomAlert(`✅ ${successCount} archivo(s) procesado(s) y validado(s) exitosamente`, 'success');
    } else {
      showCustomAlert('No se pudieron procesar los archivos', 'error');
    }
  } catch (error) {
    console.error('Error en validación:', error);
    hideProcessingDialog();
    showCustomAlert('Error al procesar los archivos. Verifica que el backend esté ejecutándose.', 'error');
  }
}

// Función para mostrar cuadro de diálogo de procesamiento
function showProcessingDialog() {
  // Crear overlay
  const overlay = document.createElement('div');
  overlay.id = 'processingOverlay';
  overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  
  // Crear modal
  const modal = document.createElement('div');
  modal.className = 'bg-white rounded-lg p-8 max-w-md mx-4 text-center shadow-xl';
  modal.innerHTML = `
    <div class="mb-6">
      <div class="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
      <h3 class="text-xl font-semibold text-gray-900 mb-2">Procesando Archivos RIPS</h3>
      <p class="text-gray-600 mb-4">Estamos validando tus archivos. Este proceso puede tomar unos minutos.</p>
      <div class="bg-blue-50 p-4 rounded-lg">
        <p class="text-sm text-blue-800 font-medium">📧 Te enviaremos un correo electrónico con los resultados detallados de la validación una vez que el proceso esté completo.</p>
      </div>
    </div>
    <div class="text-sm text-gray-500">
      <p>• Validando estructura de archivos</p>
      <p>• Verificando códigos RIPS</p>
      <p>• Generando reporte detallado</p>
    </div>
  `;
  
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
}

// Función para ocultar cuadro de diálogo de procesamiento
function hideProcessingDialog() {
  const overlay = document.getElementById('processingOverlay');
  if (overlay) {
    overlay.remove();
  }
  
  // Mostrar resultados
  const validationResults = document.getElementById('validationResults');
  validationResults.classList.remove('hidden');
}

// Función para mostrar resultados de validación
function displayValidationResults(uploadResults) {
  const resultsContainer = document.getElementById('resultsContainer');
  let html = '';
  
  // Mensaje informativo
  html += `
    <div class="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div class="flex items-center">
        <svg class="h-6 w-6 text-blue-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <div>
          <p class="text-blue-800 font-medium">✅ Archivos procesados</p>
          <p class="text-sm text-blue-600">Los archivos han sido subidos al servidor. Revisa los resultados de validación a continuación.</p>
        </div>
      </div>
    </div>
  `;
  
  uploadResults.forEach((result) => {
    // Si validation.errors es un array, filtrar mensajes de éxito y contar solo errores reales
    let errorCount = 0;
    if (Array.isArray(result.validation?.errors)) {
      errorCount = result.validation.errors.filter(error => {
        const errorMsg = error.message || error.error_message || error;
        // Excluir mensajes de éxito (que empiezan con ✅ o dicen "procesado exitosamente")
        if (typeof errorMsg === 'string') {
          return !errorMsg.includes('✅') && !errorMsg.toLowerCase().includes('procesado exitosamente');
        }
        return true;
      }).length;
    } else if (result.validation?.errors) {
      errorCount = result.validation.errors;
    }
    
    const hasErrors = !result.success || result.validationError || errorCount > 0;
    
    html += `
      <div class="mb-6 p-4 border rounded-lg ${hasErrors ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-semibold text-gray-900">${result.file.name}</h4>
          <span class="px-2 py-1 rounded-full text-xs font-medium ${hasErrors ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}">
            ${hasErrors ? 'Con errores' : 'Exitoso'}
          </span>
        </div>
        <p class="text-sm text-gray-600 mb-3">Tamaño: ${(result.file.size / 1024 / 1024).toFixed(2)} MB | Tipo: ${result.file.name.split('.').pop().toUpperCase()}</p>
        ${!result.success ? `
          <div class="mt-3">
            <p class="text-sm font-medium text-red-800 mb-2">❌ Error al subir archivo:</p>
            <p class="text-sm text-red-700">${result.error}</p>
          </div>
        ` : result.validationError ? `
          <div class="mt-3">
            <p class="text-sm font-medium text-orange-800 mb-2">⚠️ Error de validación:</p>
            <p class="text-sm text-orange-700">${result.validationError.message}</p>
          </div>
        ` : result.validation ? `
          <div class="mt-3">
            ${errorCount > 0 ? `
              <div class="bg-red-50 border border-red-200 rounded p-3">
                <p class="text-sm font-medium text-red-800 mb-2">⚠️ Se encontraron ${errorCount} error(es) en la validación:</p>
                ${Array.isArray(result.validation.errors) ? `
                  <ul class="text-sm text-red-700 space-y-1 max-h-32 overflow-y-auto mb-2">
                    ${result.validation.errors.slice(0, 5).map(error => {
                      const errorMsg = error.message || error.error_message || error;
                      // Filtrar mensajes de éxito que se colaron como errores
                      if (typeof errorMsg === 'string' && errorMsg.includes('✅')) {
                        return null;
                      }
                      return `<li>• ${errorMsg}</li>`;
                    }).filter(msg => msg !== null).join('')}
                    ${errorCount > 5 ? `<li class="font-medium">... y ${errorCount - 5} más</li>` : ''}
                  </ul>
                  <button onclick="viewFileResults(${result.data.file_id})" class="text-blue-600 hover:text-blue-900 text-sm font-medium underline">
                    Ver todos los detalles →
                  </button>
                ` : `
                  <p class="text-sm text-red-700">Se encontraron ${errorCount} error(es). Por favor verifica el archivo.</p>
                  <button onclick="viewFileResults(${result.data.file_id})" class="mt-2 text-blue-600 hover:text-blue-900 text-sm font-medium underline">
                    Ver detalles completos →
                  </button>
                `}
              </div>
            ` : `
              <div class="bg-green-50 border border-green-200 rounded p-3">
                <p class="text-sm font-medium text-green-800">✅ Archivo validado correctamente sin errores.</p>
              </div>
            `}
          </div>
        ` : `
          <p class="text-sm text-gray-600">⏳ Archivo cargado, validación en proceso...</p>
        `}
      </div>
    `;
  });
  
  // Botón para ir al historial
  html += `
    <div class="mt-6 text-center">
      <button onclick="showHistory()" class="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium">
        Ver Historial Completo
      </button>
    </div>
  `;
  
  resultsContainer.innerHTML = html;
}

// Función para mostrar detalles de un archivo específico
function showFileDetails(fileName, status) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen bg-gray-50">
      <!-- Navbar -->
      <nav class="bg-blue-800 p-4 shadow-md">
        <div class="flex justify-between items-center">
          <div class="flex items-center">
            <h1 class="text-white text-2xl font-bold">RIPSCloud</h1>
            <div class="ml-6 space-x-4">
              <button onclick="showDashboard()" class="text-blue-200 hover:text-white">Dashboard</button>
              <button onclick="showUpload()" class="text-blue-200 hover:text-white">Cargar RIPS</button>
              <button onclick="showHistory()" class="text-blue-200 hover:text-white">Historial</button>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-white">Hola, ${window.ripsCloudApp.currentUser.username}</span>
            <button onclick="logout()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Cerrar Sesión</button>
          </div>
        </div>
      </nav>
      
      <!-- Contenido principal -->
      <div class="container mx-auto p-8">
        <div class="bg-white rounded-lg shadow-lg p-8">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-3xl font-bold text-blue-800">Detalles de Validación</h2>
            <button onclick="showHistory()" class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg">
              ← Volver al Historial
            </button>
          </div>
          
          <!-- Información del archivo -->
          <div class="bg-gray-50 p-6 rounded-lg mb-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-4">${fileName}</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p class="text-sm font-medium text-gray-500">Fecha de Carga</p>
                <p class="text-gray-900">27/09/2024 15:45</p>
              </div>
              <div>
                <p class="text-sm font-medium text-gray-500">Tamaño</p>
                <p class="text-gray-900">2.4 MB</p>
              </div>
              <div>
                <p class="text-sm font-medium text-gray-500">Estado</p>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                  ${status === 'success' ? 'Exitoso' : 'Con errores'}
                </span>
              </div>
            </div>
          </div>
          
          <!-- Resumen de validación -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-red-50 p-4 rounded-lg text-center">
              <p class="text-2xl font-bold text-red-600">3</p>
              <p class="text-sm text-red-800">Errores</p>
            </div>
            <div class="bg-yellow-50 p-4 rounded-lg text-center">
              <p class="text-2xl font-bold text-yellow-600">2</p>
              <p class="text-sm text-yellow-800">Advertencias</p>
            </div>
            <div class="bg-blue-50 p-4 rounded-lg text-center">
              <p class="text-2xl font-bold text-blue-600">1</p>
              <p class="text-sm text-blue-800">Información</p>
            </div>
            <div class="bg-green-50 p-4 rounded-lg text-center">
              <p class="text-2xl font-bold text-green-600">156</p>
              <p class="text-sm text-green-800">Registros</p>
            </div>
          </div>
          
          <!-- Detalles de errores -->
          <div class="mb-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-4">Detalles de Errores</h3>
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mensaje</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Línea</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campo</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Error
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R1001</td>
                    <td class="px-6 py-4 text-sm text-gray-900">Campo requerido faltante: ID_PACIENTE</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">5</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">ID_PACIENTE</td>
                  </tr>
                  <tr>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Error
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R1002</td>
                    <td class="px-6 py-4 text-sm text-gray-900">Formato de fecha inválido en FECHA_SERVICIO</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">12</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">FECHA_SERVICIO</td>
                  </tr>
                  <tr>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Error
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R1003</td>
                    <td class="px-6 py-4 text-sm text-gray-900">Código de servicio no válido</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">18</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">CODIGO_SERVICIO</td>
                  </tr>
                  <tr>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Advertencia
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R2001</td>
                    <td class="px-6 py-4 text-sm text-gray-900">Valor fuera del rango esperado</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">25</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">VALOR_SERVICIO</td>
                  </tr>
                  <tr>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Advertencia
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R2002</td>
                    <td class="px-6 py-4 text-sm text-gray-900">Campo opcional con formato inusual</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">32</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">OBSERVACIONES</td>
                  </tr>
                  <tr>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Información
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R0001</td>
                    <td class="px-6 py-4 text-sm text-gray-900">Validación completada exitosamente</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- Acciones -->
          <div class="flex space-x-4">
            <button onclick="downloadReport('${fileName}')" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg">
              Descargar Reporte
            </button>
            <button onclick="revalidateFile('${fileName}')" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg">
              Revalidar Archivo
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Función para descargar reporte
function downloadReport(fileName) {
  showCustomAlert(`Descargando reporte de validación para ${fileName}...`, 'info');
}

// Función para revalidar archivo
function revalidateFile(fileName) {
  showCustomAlert(`Revalidando archivo ${fileName}...`, 'info');
}

// Función para validar archivo (versión individual)
function validateFile() {
  // Mostrar cuadro de diálogo de procesamiento
  showProcessingDialog();
  
  // Simular validación con delay
  setTimeout(() => {
    hideProcessingDialog();
    document.getElementById('validationResults').classList.remove('hidden');
    // Mostrar mensaje de éxito
    const resultsContainer = document.getElementById('resultsContainer');
    resultsContainer.innerHTML = `
      <div class="bg-green-50 p-4 rounded-lg">
        <p class="text-green-800">✅ Validación completada exitosamente</p>
        <p class="text-sm text-green-600 mt-2">El archivo RIPS ha sido validado correctamente sin errores.</p>
      </div>
    `;
  }, 2000);
}

// Función para verificar autenticación al iniciar
async function checkAuthOnStartup() {
  const token = localStorage.getItem('ripscloud_token');
  const userStr = localStorage.getItem('ripscloud_user');
  
  if (token && userStr) {
    try {
      // Verificar que el token sea válido haciendo una petición al backend
      const response = await fetch(window.AppConfig.API_URL + window.AppConfig.ENDPOINTS.FILES, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        // Token válido, restaurar sesión
        const user = JSON.parse(userStr);
        window.ripsCloudApp.currentUser = user;
        window.ripsCloudApp.isAuthenticated = true;
        showDashboard();
      } else {
        // Token inválido o expirado, limpiar y mostrar login
        localStorage.removeItem('ripscloud_token');
        localStorage.removeItem('ripscloud_user');
        showLoginPage();
      }
    } catch (error) {
      console.error('Error verificando token:', error);
      // Error de conexión, pero mantenemos la sesión local
      const user = JSON.parse(userStr);
      window.ripsCloudApp.currentUser = user;
      window.ripsCloudApp.isAuthenticated = true;
      showDashboard();
    }
  } else {
    // No hay token, mostrar login
    showLoginPage();
  }
}

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', function() {
  checkAuthOnStartup();
});
