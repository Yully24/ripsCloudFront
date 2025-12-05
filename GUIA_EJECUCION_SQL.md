# 📋 GUÍA DE EJECUCIÓN DE SCRIPTS SQL EN SUPABASE

## Orden de Ejecución

Ejecuta los scripts en este orden en Supabase Dashboard → SQL Editor:

---

### **Paso 1: Eliminar Columnas en Español** (si ya las agregaste)

📄 Archivo: `ELIMINAR_COLUMNAS_ESPAÑOL.sql`

- **Cuándo ejecutar:** Solo si anteriormente agregaste columnas con nombres en español
- **Qué hace:** Elimina las columnas con nombres en español (camelCase)
- **Tiempo estimado:** 1 minuto

---

### **Paso 2: Crear Tablas Faltantes** ⭐ **NUEVO**

📄 Archivo: `CREAR_TABLAS_FALTANTES.sql`

- **Cuándo ejecutar:** Siempre (para crear las tablas que pueden no existir)
- **Qué hace:** Crea las tablas:
  - `rips_emergencies` (Urgencias)
  - `rips_hospitalizations` (Hospitalizaciones)
  - `rips_newborns` (Recién Nacidos)
- **Tiempo estimado:** 1-2 minutos
- **Nota:** Usa `CREATE TABLE IF NOT EXISTS` por lo que es seguro ejecutarlo varias veces

---

### **Paso 3: Agregar Columnas Faltantes en Inglés**

📄 Archivo: `SQL_COMPLETO_SUPABASE.sql`

- **Cuándo ejecutar:** Después de crear las tablas
- **Qué hace:** Agrega todas las columnas faltantes en inglés (snake_case) a:
  - `rips_control`
  - `rips_users`
  - `rips_consultations`
  - `rips_procedures`
  - `rips_medications`
  - `rips_emergencies` (si existe)
  - `rips_hospitalizations` (si existe)
  - `rips_newborns` (si existe)
  - `rips_other_services` (si existe)
- **Tiempo estimado:** 1-2 minutos

---

## Resumen del Proceso

```
┌─────────────────────────────────────┐
│ 1. ELIMINAR_COLUMNAS_ESPAÑOL.sql   │ (Opcional - solo si las agregaste antes)
└─────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────┐
│ 2. CREAR_TABLAS_FALTANTES.sql      │ (Nuevo - crea tablas que faltan)
└─────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────┐
│ 3. SQL_COMPLETO_SUPABASE.sql       │ (Agrega columnas en inglés)
└─────────────────────────────────────┘
```

---

## Tablas que se Crean

### `rips_emergencies` (AU - Urgencias)
- Información de servicios de urgencias
- Campos: fechas de ingreso/egreso, diagnósticos, valores, etc.

### `rips_hospitalizations` (AH - Hospitalizaciones)
- Información de hospitalizaciones
- Campos: días de estancia, tipo de egreso, diagnósticos, etc.

### `rips_newborns` (AN - Recién Nacidos)
- Información de recién nacidos
- Campos: peso al nacer, edad gestacional, diagnósticos, etc.

---

## Columnas que se Agregan (en inglés)

### Tablas Principales (1-5)
- ✅ `rips_control`: `obligated_entity_document_number`, `cuv`, `invoice_type`, etc.
- ✅ `rips_users`: `municipality_residence_code`, `country_residence_code`, etc.
- ✅ `rips_consultations`: `service_code`, `collection_concept`, etc.
- ✅ `rips_procedures`: `service_code`, `service_group`, etc.
- ✅ `rips_medications`: `collection_concept`, `commission_value`, etc.

### Tablas Adicionales (6-9)
- ✅ `rips_emergencies`: `consecutive`
- ✅ `rips_hospitalizations`: `consecutive`
- ✅ `rips_newborns`: `consecutive`
- ✅ `rips_other_services`: `consecutive`

---

## Verificación

Después de ejecutar todos los scripts, puedes verificar con:

```sql
-- Ver todas las tablas RIPS
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
    AND table_name LIKE 'rips_%'
ORDER BY table_name;

-- Ver columnas de una tabla específica
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'rips_control' 
ORDER BY column_name;
```

---

## Notas Importantes

1. ✅ Todos los scripts usan `IF NOT EXISTS` o `IF EXISTS`, son seguros de ejecutar múltiples veces
2. ✅ Las tablas se crean con todos sus campos base + índices
3. ✅ Las columnas se agregan solo si no existen
4. ✅ Todas las columnas están en **inglés (snake_case)** según el estándar

---

## Problemas Comunes

### Error: "relation does not exist"
- **Solución:** Ejecuta primero `CREAR_TABLAS_FALTANTES.sql`

### Error: "column already exists"
- **Solución:** Es normal, el script usa `IF NOT EXISTS` y no afecta

### Error: "syntax error"
- **Solución:** Copia el contenido completo del archivo, no solo una parte

---

**¡Listo!** Después de ejecutar estos scripts, todas las tablas estarán listas para recibir datos RIPS. 🎯

