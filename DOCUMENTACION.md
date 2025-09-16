# Sistema de Registro de Créditos - Documentación Técnica

## Índice
1. [Descripción General](#descripción-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Requisitos del Sistema](#requisitos-del-sistema)
4. [Instalación y Configuración](#instalación-y-configuración)
5. [API REST - Documentación](#api-rest---documentación)
6. [Base de Datos](#base-de-datos)
7. [Frontend](#frontend)
8. [Seguridad](#seguridad)
9. [Logging y Monitoreo](#logging-y-monitoreo)
10. [Pruebas](#pruebas)
11. [Despliegue](#despliegue)
12. [Mantenimiento](#mantenimiento)
13. [Solución de Problemas](#solución-de-problemas)

---

## Descripción General

El **Sistema de Registro de Créditos** es una aplicación web completa desarrollada con Flask (Python) y JavaScript vanilla que permite gestionar información de créditos financieros de manera eficiente y segura.

### Características Principales
- ✅ **CRUD Completo**: Crear, leer, actualizar y eliminar créditos
- ✅ **API REST**: Endpoints bien documentados y estructurados
- ✅ **Validación Robusta**: Validación tanto en frontend como backend
- ✅ **Visualización de Datos**: Gráficos interactivos con Chart.js
- ✅ **Interfaz Moderna**: UI responsiva y amigable
- ✅ **Base de Datos SQLite**: Almacenamiento persistente y confiable
- ✅ **Logging Completo**: Sistema de logs para auditoría
- ✅ **Manejo de Errores**: Gestión robusta de errores y excepciones

---

## Arquitectura del Sistema

### Arquitectura de 3 Capas

```
┌─────────────────────────────────────┐
│           FRONTEND                  │
│  (HTML5 + CSS3 + JavaScript)       │
│  - Interfaz de usuario              │
│  - Validación del lado cliente     │
│  - Visualización con Chart.js       │
└─────────────────┬───────────────────┘
                  │ HTTP/JSON
┌─────────────────▼───────────────────┐
│           BACKEND                   │
│         (Flask + Python)            │
│  - API REST                         │
│  - Lógica de negocio               │
│  - Validación del servidor         │
│  - Manejo de errores               │
└─────────────────┬───────────────────┘
                  │ SQL
┌─────────────────▼───────────────────┐
│        BASE DE DATOS                │
│          (SQLite)                   │
│  - Almacenamiento persistente       │
│  - Integridad referencial          │
│  - Índices optimizados             │
└─────────────────────────────────────┘
```

### Componentes del Sistema

#### Backend (Flask)
- **app.py**: Aplicación principal Flask
- **DatabaseManager**: Gestión de conexiones a la base de datos
- **CreditoValidator**: Validación de datos de entrada
- **CreditoService**: Lógica de negocio y operaciones CRUD
- **Error Handlers**: Manejo centralizado de errores

#### Frontend
- **templates/index.html**: Interfaz de usuario principal
- **static/js/app.js**: Lógica del cliente y comunicación con API
- **static/css/**: Estilos CSS (integrados en HTML)

#### Base de Datos
- **creditos.db**: Base de datos SQLite
- **Esquema optimizado** con índices para consultas eficientes

---

## Requisitos del Sistema

### Requisitos de Software
- **Python**: 3.8 o superior
- **pip**: Gestor de paquetes de Python
- **Navegador web moderno**: Chrome 80+, Firefox 75+, Safari 13+, Edge 80+

### Dependencias Python
```
Flask==2.3.3
Flask-CORS==4.0.0
Werkzeug==2.3.7
Jinja2==3.1.2
MarkupSafe==2.1.3
Waitress==2.1.2
click==8.1.7
itsdangerous==2.1.2
```

### Requisitos de Hardware
- **RAM**: Mínimo 512MB, recomendado 1GB
- **Almacenamiento**: 100MB libres
- **CPU**: Cualquier procesador moderno

---

## Instalación y Configuración

### 1. Clonar o Descargar el Proyecto
```bash
# Si tienes git instalado
git clone <url-del-repositorio>
cd CreditosMex

# O descargar y extraer el archivo ZIP
```

### 2. Crear Entorno Virtual (Recomendado)
```bash
# Crear entorno virtual
python3 -m venv venv

# Activar entorno virtual
# En macOS/Linux:
source venv/bin/activate

# En Windows:
venv\Scripts\activate
```

### 3. Instalar Dependencias
```bash
pip install -r requirements.txt
```

### 4. Configurar Variables de Entorno (Opcional)
```bash
# Crear archivo .env (opcional)
echo "FLASK_ENV=development" > .env
echo "FLASK_DEBUG=True" >> .env
```

### 5. Inicializar la Base de Datos
```bash
# La base de datos se inicializa automáticamente al ejecutar la aplicación
python app.py
```

### 6. Ejecutar la Aplicación
```bash
# Modo desarrollo
python app.py

# O usando Flask CLI
flask run

# Para producción (usando Waitress)
waitress-serve --host=0.0.0.0 --port=5000 app:app
```

### 7. Acceder a la Aplicación
Abrir navegador web y navegar a: `http://localhost:5000`

---

## API REST - Documentación

### Base URL
```
http://localhost:5000/api
```

### Endpoints Disponibles

#### 1. Health Check
```http
GET /api/health
```
**Respuesta:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "version": "1.0.0"
}
```

#### 2. Obtener Todos los Créditos
```http
GET /api/creditos
```
**Respuesta:**
```json
[
  {
    "id": 1,
    "cliente": "Juan Pérez",
    "monto": 50000.0,
    "tasa_interes": 12.5,
    "plazo": 24,
    "fecha_otorgamiento": "2024-01-15",
    "fecha_creacion": "2024-01-01T10:00:00",
    "fecha_actualizacion": "2024-01-01T10:00:00"
  }
]
```

#### 3. Crear Nuevo Crédito
```http
POST /api/creditos
Content-Type: application/json

{
  "cliente": "María García",
  "monto": 75000,
  "tasa_interes": 10.8,
  "plazo": 36,
  "fecha_otorgamiento": "2024-02-20"
}
```
**Respuesta (201):**
```json
{
  "message": "Crédito creado exitosamente",
  "credito": {
    "id": 2,
    "cliente": "María García",
    "monto": 75000.0,
    "tasa_interes": 10.8,
    "plazo": 36,
    "fecha_otorgamiento": "2024-02-20",
    "fecha_creacion": "2024-01-01T11:00:00",
    "fecha_actualizacion": "2024-01-01T11:00:00"
  }
}
```

#### 4. Obtener Crédito por ID
```http
GET /api/creditos/{id}
```
**Respuesta:**
```json
{
  "id": 1,
  "cliente": "Juan Pérez",
  "monto": 50000.0,
  "tasa_interes": 12.5,
  "plazo": 24,
  "fecha_otorgamiento": "2024-01-15",
  "fecha_creacion": "2024-01-01T10:00:00",
  "fecha_actualizacion": "2024-01-01T10:00:00"
}
```

#### 5. Actualizar Crédito
```http
PUT /api/creditos/{id}
Content-Type: application/json

{
  "cliente": "Juan Pérez García",
  "monto": 55000,
  "tasa_interes": 11.5,
  "plazo": 30,
  "fecha_otorgamiento": "2024-01-15"
}
```
**Respuesta:**
```json
{
  "message": "Crédito actualizado exitosamente",
  "credito": {
    "id": 1,
    "cliente": "Juan Pérez García",
    "monto": 55000.0,
    "tasa_interes": 11.5,
    "plazo": 30,
    "fecha_otorgamiento": "2024-01-15",
    "fecha_creacion": "2024-01-01T10:00:00",
    "fecha_actualizacion": "2024-01-01T12:00:00"
  }
}
```

#### 6. Eliminar Crédito
```http
DELETE /api/creditos/{id}
```
**Respuesta:**
```json
{
  "message": "Crédito eliminado exitosamente"
}
```

#### 7. Obtener Estadísticas
```http
GET /api/estadisticas
```
**Respuesta:**
```json
{
  "total_creditos": 10,
  "suma_montos": 500000.0,
  "promedio_monto": 50000.0,
  "promedio_tasa": 12.5,
  "creditos_por_cliente": [
    {
      "cliente": "Juan Pérez",
      "cantidad": 2,
      "total_monto": 100000.0
    }
  ]
}
```

### Códigos de Estado HTTP
- **200**: Operación exitosa
- **201**: Recurso creado exitosamente
- **400**: Solicitud inválida (errores de validación)
- **404**: Recurso no encontrado
- **500**: Error interno del servidor

### Validaciones de Datos

#### Campos Requeridos
- `cliente`: Texto, mínimo 2 caracteres
- `monto`: Número positivo, máximo $10,000,000
- `tasa_interes`: Número entre 0% y 100%
- `plazo`: Entero positivo, máximo 360 meses
- `fecha_otorgamiento`: Fecha en formato YYYY-MM-DD, no futura

---

## Base de Datos

### Esquema de la Base de Datos

#### Tabla: `creditos`
```sql
CREATE TABLE creditos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT NOT NULL,
    monto REAL NOT NULL CHECK(monto > 0),
    tasa_interes REAL NOT NULL CHECK(tasa_interes >= 0 AND tasa_interes <= 100),
    plazo INTEGER NOT NULL CHECK(plazo > 0),
    fecha_otorgamiento TEXT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimización
CREATE INDEX idx_cliente ON creditos(cliente);
CREATE INDEX idx_fecha_otorgamiento ON creditos(fecha_otorgamiento);
```

#### Descripción de Campos
- **id**: Clave primaria autoincremental
- **cliente**: Nombre del cliente (texto)
- **monto**: Monto del crédito (número decimal)
- **tasa_interes**: Tasa de interés anual (porcentaje)
- **plazo**: Plazo en meses (entero)
- **fecha_otorgamiento**: Fecha de otorgamiento (texto ISO)
- **fecha_creacion**: Timestamp de creación automático
- **fecha_actualizacion**: Timestamp de última actualización

### Operaciones de Base de Datos

#### Backup de la Base de Datos
```bash
# Crear backup
cp creditos.db creditos_backup_$(date +%Y%m%d_%H%M%S).db

# Restaurar backup
cp creditos_backup_YYYYMMDD_HHMMSS.db creditos.db
```

#### Consultas Útiles
```sql
-- Ver todos los créditos
SELECT * FROM creditos ORDER BY fecha_creacion DESC;

-- Estadísticas básicas
SELECT 
    COUNT(*) as total_creditos,
    SUM(monto) as suma_total,
    AVG(monto) as promedio_monto,
    AVG(tasa_interes) as promedio_tasa
FROM creditos;

-- Créditos por cliente
SELECT 
    cliente,
    COUNT(*) as cantidad_creditos,
    SUM(monto) as total_monto
FROM creditos 
GROUP BY cliente 
ORDER BY total_monto DESC;
```

---

## Frontend

### Tecnologías Utilizadas
- **HTML5**: Estructura semántica
- **CSS3**: Estilos modernos con variables CSS
- **JavaScript ES6+**: Lógica del cliente
- **Chart.js**: Visualización de datos
- **Font Awesome**: Iconografía

### Características del Frontend
- ✅ **Diseño Responsivo**: Adaptable a diferentes dispositivos
- ✅ **Interfaz Moderna**: UI limpia y profesional
- ✅ **Validación en Tiempo Real**: Feedback inmediato al usuario
- ✅ **Animaciones Suaves**: Transiciones CSS optimizadas
- ✅ **Accesibilidad**: Cumple estándares WCAG
- ✅ **Performance**: Carga rápida y eficiente

### Estructura de Archivos
```
templates/
└── index.html          # Página principal
static/
└── js/
    └── app.js          # Lógica del cliente
```

### Funcionalidades del Frontend
1. **Formulario de Créditos**: Crear y editar créditos
2. **Tabla de Créditos**: Visualizar lista con paginación
3. **Estadísticas**: Cards con métricas importantes
4. **Gráficos**: Visualización con Chart.js
5. **Modales**: Confirmaciones y alertas
6. **Validación**: Validación en tiempo real

---

## Seguridad

### Medidas de Seguridad Implementadas

#### Validación de Datos
- ✅ **Validación Dual**: Frontend y backend
- ✅ **Sanitización**: Limpieza de datos de entrada
- ✅ **Constraints de BD**: Restricciones a nivel de base de datos
- ✅ **Tipos de Datos**: Validación estricta de tipos

#### Protección contra Ataques
- ✅ **SQL Injection**: Uso de consultas parametrizadas
- ✅ **XSS**: Escape de datos en templates
- ✅ **CSRF**: Tokens de protección (recomendado para producción)
- ✅ **Input Validation**: Validación exhaustiva de entradas

#### Configuración Segura
- ✅ **Secret Key**: Clave secreta para sesiones
- ✅ **CORS**: Configuración controlada de CORS
- ✅ **Error Handling**: Manejo seguro de errores
- ✅ **Logging**: Registro de actividades para auditoría

### Recomendaciones para Producción
1. **HTTPS**: Usar certificados SSL/TLS
2. **Autenticación**: Implementar sistema de usuarios
3. **Autorización**: Control de acceso basado en roles
4. **Rate Limiting**: Limitar requests por IP
5. **Firewall**: Configurar firewall de aplicación web
6. **Backup**: Estrategia de respaldo automatizada

---

## Logging y Monitoreo

### Sistema de Logs

#### Configuración de Logging
```python
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('creditos.log'),
        logging.StreamHandler()
    ]
)
```

#### Tipos de Logs
- **INFO**: Operaciones normales
- **WARNING**: Situaciones atípicas
- **ERROR**: Errores de aplicación
- **DEBUG**: Información de depuración

#### Archivos de Log
- `creditos.log`: Log principal de la aplicación
- Rotación automática recomendada para producción

### Monitoreo

#### Métricas Importantes
- Número de requests por minuto
- Tiempo de respuesta promedio
- Errores 4xx y 5xx
- Uso de memoria y CPU
- Tamaño de la base de datos

#### Health Check
Endpoint `/api/health` para verificar estado del servicio

---

## Pruebas

### Tipos de Pruebas Recomendadas

#### 1. Pruebas Unitarias
```python
# Ejemplo con pytest
import pytest
from app import CreditoValidator

def test_validar_credito_valido():
    data = {
        'cliente': 'Juan Pérez',
        'monto': 50000,
        'tasa_interes': 12.5,
        'plazo': 24,
        'fecha_otorgamiento': '2024-01-15'
    }
    es_valido, errores = CreditoValidator.validate_credito_data(data)
    assert es_valido == True
    assert len(errores) == 0
```

#### 2. Pruebas de Integración
```python
# Ejemplo de prueba de API
def test_crear_credito_api(client):
    response = client.post('/api/creditos', json={
        'cliente': 'Test Cliente',
        'monto': 10000,
        'tasa_interes': 15.0,
        'plazo': 12,
        'fecha_otorgamiento': '2024-01-01'
    })
    assert response.status_code == 201
    assert 'credito' in response.json
```

#### 3. Pruebas de Frontend
- Validación de formularios
- Interacciones de usuario
- Responsividad
- Compatibilidad de navegadores

### Ejecutar Pruebas
```bash
# Instalar dependencias de prueba
pip install pytest pytest-flask

# Ejecutar pruebas
pytest tests/

# Con cobertura
pytest --cov=app tests/
```

---

## Despliegue

### Despliegue en Desarrollo
```bash
# Activar entorno virtual
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Ejecutar aplicación
python app.py
```

### Despliegue en Producción

#### Usando Waitress (Recomendado)
```bash
# Instalar Waitress
pip install waitress

# Ejecutar en producción
waitress-serve --host=0.0.0.0 --port=5000 app:app
```

#### Usando Gunicorn (Linux)
```bash
# Instalar Gunicorn
pip install gunicorn

# Ejecutar con Gunicorn
gunicorn --bind 0.0.0.0:5000 --workers 4 app:app
```

#### Variables de Entorno para Producción
```bash
export FLASK_ENV=production
export FLASK_DEBUG=False
export SECRET_KEY="tu-clave-secreta-muy-segura"
```

### Despliegue con Docker (Opcional)
```dockerfile
# Dockerfile
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

EXPOSE 5000
CMD ["waitress-serve", "--host=0.0.0.0", "--port=5000", "app:app"]
```

```bash
# Construir imagen
docker build -t creditos-app .

# Ejecutar contenedor
docker run -p 5000:5000 creditos-app
```

---

## Mantenimiento

### Tareas de Mantenimiento Regular

#### Diarias
- ✅ Verificar logs de errores
- ✅ Monitorear uso de recursos
- ✅ Verificar funcionamiento de la aplicación

#### Semanales
- ✅ Backup de la base de datos
- ✅ Revisar métricas de performance
- ✅ Actualizar dependencias menores

#### Mensuales
- ✅ Análisis completo de logs
- ✅ Optimización de base de datos
- ✅ Revisión de seguridad
- ✅ Actualización de dependencias mayores

### Scripts de Mantenimiento

#### Backup Automático
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
cp creditos.db "backups/creditos_backup_$DATE.db"
echo "Backup creado: creditos_backup_$DATE.db"
```

#### Limpieza de Logs
```bash
#!/bin/bash
# cleanup_logs.sh
find . -name "*.log" -mtime +30 -delete
echo "Logs antiguos eliminados"
```

---

## Solución de Problemas

### Problemas Comunes

#### 1. Error: "No module named 'flask'"
**Solución:**
```bash
# Activar entorno virtual
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt
```

#### 2. Error: "Database is locked"
**Solución:**
```bash
# Verificar procesos que usan la BD
lsof creditos.db

# Reiniciar la aplicación
pkill -f "python app.py"
python app.py
```

#### 3. Error 500 en la aplicación
**Solución:**
1. Revisar logs: `tail -f creditos.log`
2. Verificar permisos de archivos
3. Comprobar espacio en disco
4. Reiniciar la aplicación

#### 4. Frontend no carga datos
**Solución:**
1. Verificar que el backend esté ejecutándose
2. Comprobar la consola del navegador
3. Verificar conectividad de red
4. Revisar configuración de CORS

### Logs de Depuración

#### Habilitar Debug Mode
```python
# En app.py
app.run(debug=True)
```

#### Revisar Logs
```bash
# Ver logs en tiempo real
tail -f creditos.log

# Buscar errores específicos
grep "ERROR" creditos.log

# Ver últimas 100 líneas
tail -n 100 creditos.log
```

### Contacto y Soporte

Para soporte técnico o reportar problemas:
- 📧 Email: soporte@creditossistema.com
- 📞 Teléfono: +52 (55) 1234-5678
- 🌐 Documentación: https://docs.creditossistema.com

---

## Changelog

### Versión 1.0.0 (2024-01-01)
- ✅ Implementación inicial del sistema
- ✅ API REST completa
- ✅ Frontend moderno y responsivo
- ✅ Base de datos SQLite
- ✅ Sistema de validaciones
- ✅ Logging y manejo de errores
- ✅ Documentación completa

---

**© 2024 Sistema de Registro de Créditos. Todos los derechos reservados.**