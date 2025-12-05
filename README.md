# RIPSCloud Frontend

Frontend moderno y elegante para el sistema de validación de archivos RIPS (Registros Individuales de Prestación de Servicios de Salud).

## 🎨 Características

- ✅ **Interfaz moderna y responsiva** - Diseño adaptado a todos los dispositivos
- 🌓 **Modo claro/oscuro** - Soporte para tema claro y oscuro con detección automática
- 📤 **Subida de archivos** - Drag & Drop y selección múltiple de archivos
- 📊 **Validación en tiempo real** - Visualización de resultados de validación
- 📁 **Historial de archivos** - Gestión completa de archivos subidos
- 🔐 **Autenticación JWT** - Sistema seguro de autenticación
- ⚡ **Optimizado** - Carga rápida y rendimiento optimizado
- 🎯 **UX mejorada** - Interfaz intuitiva y fácil de usar

## 🚀 Tecnologías

- **Vanilla JavaScript** - Sin frameworks, JavaScript puro
- **Tailwind CSS** - Framework CSS utilitario
- **Parcel** - Bundler moderno y rápido
- **Fetch API** - Comunicación con el backend

## 📋 Requisitos Previos

- **Node.js** 16.0.0 o superior
- **npm** o **yarn**
- Backend RIPS desplegado (ver [Backend README](../rips_backend/README.md))

## 🔧 Instalación

1. **Clonar el repositorio**
   ```bash
   cd ripsCloudFront-main
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   
   El frontend se conecta automáticamente al backend configurado en `config.js`. Por defecto está configurado para usar el backend de producción:
   ```javascript
   API_BASE_URL: 'https://rips-backend-181008808949.us-central1.run.app'
   ```

## 💻 Desarrollo

### Ejecutar en modo desarrollo

```bash
npm run dev
```

Esto iniciará el servidor de desarrollo en `http://localhost:3000` y abrirá automáticamente el navegador.

### Modos disponibles

- **Desarrollo**: Hot-reload activado, herramientas de debug
- **Producción**: Build optimizado y minificado

### Scripts disponibles

```bash
# Desarrollo con hot-reload
npm run dev

# Build para producción
npm run build

# Watch mode (rebuild automático)
npm run watch

# Limpiar archivos generados
npm run clean
```

## 📁 Estructura del Proyecto

```
ripsCloudFront-main/
├── index.html          # HTML principal
├── app.js              # Lógica de la aplicación
├── config.js           # Configuración de la app (API URLs, etc.)
├── package.json        # Dependencias y scripts
├── tailwind.config.js  # Configuración de Tailwind CSS
├── postcss.config.js   # Configuración de PostCSS
├── src/
│   ├── assets/         # Imágenes, logos
│   │   └── logo.svg
│   └── styles.css      # Estilos principales
├── dist/               # Build de producción (generado)
└── README.md           # Este archivo
```

## 🌐 Configuración

### URLs del Backend

Las URLs del backend se configuran en `config.js`:

```javascript
const CONFIG = {
  development: {
    API_BASE_URL: 'https://rips-backend-181008808949.us-central1.run.app',
    API_VERSION: 'v1',
    TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
    DEBUG: true,
  },
  production: {
    API_BASE_URL: 'https://rips-backend-181008808949.us-central1.run.app',
    API_VERSION: 'v1',
    TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
    DEBUG: false,
  }
};
```

### Modo Oscuro/Claro

El modo oscuro/claro se gestiona automáticamente mediante:
- Detección de preferencia del sistema
- Toggle manual en la interfaz
- Preferencia guardada en `localStorage`

## 🚢 Despliegue

### Opción 1: Vercel (Recomendado)

1. **Conectar repositorio a Vercel**
   - Ir a [Vercel](https://vercel.com)
   - Importar repositorio de GitHub
   - Configurar proyecto

2. **Configuración de build**
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "framework": "parcel"
   }
   ```

3. **Variables de entorno** (si es necesario)
   - Agregar variables en Vercel Dashboard
   - Variables públicas se pueden usar en `config.js`

4. **Desplegar**
   ```bash
   vercel --prod
   ```

### Opción 2: GitHub Pages

1. **Build del proyecto**
   ```bash
   npm run build
   ```

2. **Configurar GitHub Pages**
   - Settings → Pages
   - Source: `gh-pages` branch o `/docs` folder

3. **Subir dist/**
   ```bash
   npm run build
   git add dist/
   git commit -m "Build for production"
   git push origin main
   ```

### Opción 3: Servidor estático

1. **Build del proyecto**
   ```bash
   npm run build
   ```

2. **Subir contenido de `dist/` al servidor**
   - Usar cualquier servidor web (Apache, Nginx, etc.)
   - Asegurarse de que el servidor soporte SPA (Single Page Application)

## 📖 Uso

### Login

1. Acceder a la aplicación
2. Ingresar credenciales:
   - Usuario: `admin`
   - Contraseña: (configurada en el backend)

### Subir Archivos

1. Ir a la sección "Subir Archivo"
2. Arrastrar archivos o hacer clic para seleccionar
3. Formatos soportados: **JSON**, **TXT**, **ZIP**
4. Tamaño máximo: **20MB por archivo**
5. Seleccionar múltiples archivos si es necesario

### Ver Resultados

1. Después de subir, los archivos se validan automáticamente
2. Ver resultados en la sección "Historial"
3. Hacer clic en "Ver detalles" para ver información completa
4. Descargar reportes si están disponibles

## 🔍 Formatos de Archivo Soportados

- **JSON** - Archivos RIPS en formato JSON
- **TXT** - Archivos RIPS en formato de texto plano
- **ZIP** - Archivos comprimidos con múltiples archivos RIPS

## 🗄️ SQL Scripts

El proyecto incluye scripts SQL para configurar Supabase:

- `SQL_COMPLETO_SUPABASE.sql` - Schema completo de Supabase
- `CREAR_TABLAS_FALTANTES.sql` - Crear tablas RIPS faltantes
- `SQL_FORZAR_AGREGAR_COLUMNAS.sql` - Agregar columnas necesarias

Ver `GUIA_EJECUCION_SQL.md` para instrucciones detalladas.

## 🐛 Solución de Problemas

### El servidor no inicia

- Verificar que Node.js 16+ esté instalado: `node --version`
- Limpiar cache: `npm run clean && npm install`
- Verificar que el puerto 3000 esté disponible

### No se conecta al backend

- Verificar que `config.js` tenga la URL correcta del backend
- Verificar que el backend esté desplegado y funcionando
- Revisar la consola del navegador para errores de CORS

### Los archivos no se suben

- Verificar el tamaño del archivo (máximo 20MB)
- Verificar el formato (JSON, TXT, ZIP)
- Revisar la consola del navegador para errores
- Verificar que el token de autenticación sea válido

## 📝 Licencia

Este proyecto está bajo la Licencia MIT.

## 🤝 Contribuir

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📞 Soporte

Para problemas o preguntas:
- Abrir un issue en GitHub
- Revisar la documentación del backend: [Backend README](../rips_backend/README.md)

## 🔗 Enlaces Relacionados

- [Backend API](../rips_backend/README.md)
- [Documentación de la API](../rips_backend/docs/API_ENDPOINTS.md)
- [Guía de Validaciones](../rips_backend/docs/VALIDATION_RULES.md)

---

**Desarrollado con ❤️ para el sistema RIPS Cloud**
