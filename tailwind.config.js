/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta oficial RIPSCloud
        'rips-blue': {
          50: '#EFF6FF',   // Azul Suave - fondos
          500: '#3B82F6',  // Azul Claro - botones primarios
          800: '#1E40AF',  // Azul Corporativo - headers
        },
        'rips-success': '#10B981',    // Verde Éxito
        'rips-error': '#EF4444',      // Rojo Error  
        'rips-warning': '#F59E0B',    // Amarillo Advertencia
        'rips-gray': {
          50: '#F9FAFB',   // Gris Claro - fondos cards
          500: '#6B7280',  // Gris Neutro - textos secundarios
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'rips': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'rips-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
