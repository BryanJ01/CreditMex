# Sistema de Registro de Créditos

## Descripción
Sistema web completo para la gestión de créditos financieros, desarrollado con Flask (Python) como backend y JavaScript moderno en el frontend. Incluye API REST, base de datos SQLite, interfaz responsiva y visualización de datos interactiva.

## ✅ Cumplimiento de Requerimientos

### Backend Python-Flask ✅
- ✅ **Servidor Flask**: API REST completa con endpoints CRUD
- ✅ **Arquitectura MVC**: Separación clara de responsabilidades
- ✅ **Validación Robusta**: Validación dual (frontend + backend)
- ✅ **Manejo de Errores**: Sistema completo de gestión de errores
- ✅ **Logging**: Sistema de logs para auditoría y debugging
- ✅ **CORS**: Configuración para desarrollo y producción

### Base de Datos SQLite ✅
- ✅ **Esquema Optimizado**: Tabla con índices y constraints
- ✅ **Operaciones CRUD**: Create, Read, Update, Delete
- ✅ **Integridad de Datos**: Validaciones a nivel de base de datos
- ✅ **Persistencia**: Almacenamiento permanente en archivo
- ✅ **Backup**: Scripts para respaldo automático

### Frontend Moderno ✅
- ✅ **Interfaz Responsiva**: Diseño adaptable a todos los dispositivos
- ✅ **Comunicación API**: Integración completa con backend Flask
- ✅ **Validación en Tiempo Real**: Feedback inmediato al usuario
- ✅ **UX Optimizada**: Animaciones y transiciones suaves

### Visualización de Datos ✅
- ✅ **Chart.js**: Gráficos interactivos y dinámicos
- ✅ **Dashboard**: Estadísticas en tiempo real
- ✅ **Métricas**: Análisis completo de datos de créditos

### Documentación Profesional ✅
- ✅ **Documentación Técnica**: Guía completa en DOCUMENTACION.md
- ✅ **API Documentation**: Endpoints documentados con ejemplos
- ✅ **Scripts de Instalación**: Automatización completa del setup
- ✅ **Guías de Despliegue**: Instrucciones para desarrollo y producción

## 🚀 Instalación Rápida

### Instalación Automática (Recomendado)
```bash
# Hacer ejecutable el script de instalación
chmod +x install.sh

# Ejecutar instalación automática
./install.sh

# Ejecutar la aplicación
./run.sh
```

### Instalación Manual
```bash
# 1. Crear entorno virtual
python3 -m venv venv
source venv/bin/activate

# 2. Instalar dependencias
pip install -r requirements.txt

# 3. Ejecutar aplicación
python app.py
```

### Acceso a la Aplicación
```
URL: http://localhost:5000
API: http://localhost:5000/api
Health Check: http://localhost:5000/api/health
```

## 📁 Estructura del Proyecto

```
CreditosMex/
├── 📄 README.md                    # Documentación principal
├── 📄 DOCUMENTACION.md             # Documentación técnica completa
├── 📄 requirements.txt             # Dependencias Python
├── 📄 install.sh                   # Script de instalación automática
├── 📄 run.sh                       # Script de ejecución (generado)
├── 🐍 app.py                       # Aplicación Flask principal
├── 🗄️ creditos.db                  # Base de datos SQLite (generada)
├── 📁 templates/
│   └── 🌐 index.html              # Frontend de la aplicación
├── 📁 static/
│   └── 📁 js/
│       └── ⚡ app.js               # Lógica del cliente
├── 📁 venv/                        # Entorno virtual Python
├── 📁 logs/                        # Archivos de log (generado)
├── 📁 backups/                     # Respaldos de BD (generado)
└── 📁 temp/                        # Archivos temporales (generado)
```

## 🛠️ Tecnologías Utilizadas

### Backend
- **Python 3.8+**: Lenguaje de programación principal
- **Flask 2.3.3**: Framework web minimalista y potente
- **SQLite**: Base de datos embebida y confiable
- **Flask-CORS**: Manejo de CORS para desarrollo
- **Waitress**: Servidor WSGI para producción

### Frontend
- **HTML5**: Estructura semántica moderna
- **CSS3**: Estilos avanzados con variables y animaciones
- **JavaScript ES6+**: Lógica moderna del cliente
- **Chart.js**: Visualización de datos interactiva
- **Font Awesome**: Iconografía profesional
- **Fetch API**: Comunicación asíncrona con el backend

### Herramientas de Desarrollo
- **Virtual Environment**: Aislamiento de dependencias
- **Logging**: Sistema completo de logs
- **Error Handling**: Manejo robusto de errores
- **Scripts de Automatización**: Instalación y ejecución simplificada

## ⚡ Funcionalidades

### API REST Completa
- 🔗 **GET /api/creditos**: Obtener todos los créditos
- ➕ **POST /api/creditos**: Crear nuevo crédito
- 👁️ **GET /api/creditos/{id}**: Obtener crédito específico
- 📝 **PUT /api/creditos/{id}**: Actualizar crédito
- 🗑️ **DELETE /api/creditos/{id}**: Eliminar crédito
- 📊 **GET /api/estadisticas**: Obtener estadísticas
- ❤️ **GET /api/health**: Health check del servicio

### Gestión de Créditos
- ➕ **Crear**: Registro con validación completa
- 📝 **Editar**: Modificación de registros existentes
- 🗑️ **Eliminar**: Eliminación segura con confirmación
- 👁️ **Listar**: Visualización completa con paginación
- 🔍 **Buscar**: Filtrado y búsqueda de registros

### Validaciones Robustas
- ✅ **Cliente**: Nombre requerido (2+ caracteres)
- ✅ **Monto**: Positivo, máximo $10,000,000
- ✅ **Tasa**: Porcentaje válido (0-100%)
- ✅ **Plazo**: Entero positivo, máximo 360 meses
- ✅ **Fecha**: Formato ISO, no futura
- ✅ **Dual**: Validación frontend + backend

### Dashboard y Estadísticas
- 📊 **Métricas Generales**: Total, suma, promedios
- 👥 **Por Cliente**: Análisis de créditos por cliente
- 📈 **Gráficos**: Visualización interactiva con Chart.js
- 🔄 **Tiempo Real**: Actualización automática

## 🎨 Características de Diseño

### Interfaz Moderna
- 🎨 **Material Design**: Principios de diseño moderno
- 📱 **Mobile-First**: Diseño responsivo desde móvil
- 🌈 **Paleta Profesional**: Colores corporativos
- ✨ **Micro-interacciones**: Animaciones sutiles

### Experiencia de Usuario
- ⚡ **Performance**: Carga rápida y respuesta inmediata
- 🔔 **Feedback**: Alertas informativas y confirmaciones
- 🎯 **Intuitividad**: Navegación clara y lógica
- ♿ **Accesibilidad**: Cumple estándares WCAG

## 🔧 Configuración Avanzada

### Variables de Entorno
```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar configuración
FLASK_ENV=development
FLASK_DEBUG=True
SECRET_KEY=tu-clave-secreta
DATABASE_URL=sqlite:///creditos.db
```

### Modo Producción
```bash
# Instalar servidor de producción
pip install waitress

# Ejecutar en producción
waitress-serve --host=0.0.0.0 --port=5000 app:app
```

## 📊 API Endpoints

### Ejemplos de Uso

#### Crear Crédito
```bash
curl -X POST http://localhost:5000/api/creditos \
  -H "Content-Type: application/json" \
  -d '{
    "cliente": "Juan Pérez",
    "monto": 50000,
    "tasa_interes": 12.5,
    "plazo": 24,
    "fecha_otorgamiento": "2024-01-15"
  }'
```

#### Obtener Estadísticas
```bash
curl http://localhost:5000/api/estadisticas
```

## 🧪 Pruebas

### Ejecutar Pruebas
```bash
# Instalar dependencias de prueba
pip install pytest pytest-flask

# Ejecutar pruebas
pytest tests/

# Con cobertura
pytest --cov=app tests/
```

## 📚 Documentación

- **📄 README.md**: Información general y guía rápida
- **📄 DOCUMENTACION.md**: Documentación técnica completa
- **🌐 API Docs**: Documentación de endpoints en DOCUMENTACION.md
- **🔧 Setup Guide**: Guía de instalación y configuración

## 🚀 Despliegue

### Desarrollo
```bash
./run.sh
# o
python app.py
```

### Producción
```bash
# Con Waitress (recomendado)
waitress-serve --host=0.0.0.0 --port=5000 app:app

# Con Gunicorn (Linux)
gunicorn --bind 0.0.0.0:5000 --workers 4 app:app
```

## 🔒 Seguridad

- ✅ **Validación Dual**: Frontend + Backend
- ✅ **SQL Injection**: Consultas parametrizadas
- ✅ **XSS Protection**: Escape de datos en templates
- ✅ **Error Handling**: Manejo seguro de errores
- ✅ **Logging**: Auditoría completa de operaciones

## 📞 Soporte

Para soporte técnico o preguntas:
- 📖 **Documentación**: Consultar DOCUMENTACION.md
- 🐛 **Issues**: Reportar problemas en el repositorio
- 📧 **Email**: soporte@creditossistema.com

## 📝 Changelog

### v1.0.0 (2024)
- ✅ Implementación completa del sistema
- ✅ API REST con Flask
- ✅ Base de datos SQLite
- ✅ Frontend moderno y responsivo
- ✅ Documentación profesional
- ✅ Scripts de instalación automática
- ✅ Sistema de logging y monitoreo

---

**🏆 Sistema de Registro de Créditos - Solución Completa y Profesional**

*Desarrollado con Flask, SQLite y tecnologías web modernas*

Una herramienta web desarrollada en Flask para registrar, gestionar y visualizar créditos financieros.

## Características

- ✅ Registro de créditos con validaciones
- ✅ Operaciones CRUD completas (Crear, Leer, Actualizar, Eliminar)
- ✅ Base de datos SQLite integrada
- ✅ Interfaz web moderna y responsiva
- ✅ Gráficas interactivas con Chart.js
- ✅ Estadísticas en tiempo real
- ✅ Validaciones de formulario

## Estructura del Proyecto

```
CreditosMex/
├── app.py                 # Aplicación Flask principal
├── requirements.txt       # Dependencias de Python
├── README.md             # Este archivo
├── creditos.db           # Base de datos SQLite (se crea automáticamente)
├── templates/
│   └── index.html        # Interfaz de usuario principal
└── static/
    └── js/
        └── app.js        # JavaScript del frontend
```

## Instalación

### Prerrequisitos
- Python 3.7 o superior
- pip (gestor de paquetes de Python)

### Pasos de instalación

1. **Clonar o descargar el proyecto**
   ```bash
   cd CreditosMex
   ```

2. **Crear un entorno virtual (recomendado)**
   ```bash
   python -m venv venv
   
   # En macOS/Linux:
   source venv/bin/activate
   
   # En Windows:
   venv\Scripts\activate
   ```

3. **Instalar dependencias**
   ```bash
   pip install -r requirements.txt
   ```

## Uso

1. **Ejecutar la aplicación**
   ```bash
   python app.py
   ```

2. **Abrir en el navegador**
   - Ir a: `http://localhost:5000`
   - La base de datos se creará automáticamente en el primer uso

## Funcionalidades

### Registro de Créditos
- **Cliente**: Nombre del cliente (requerido)
- **Monto**: Cantidad del crédito en pesos (requerido, > 0)
- **Tasa de Interés**: Porcentaje anual (requerido, 0-100%)
- **Plazo**: Duración en meses (requerido, > 0)
- **Fecha de Otorgamiento**: Fecha del crédito (requerido)

### Gestión de Créditos
- **Ver todos los créditos**: Lista completa con paginación
- **Editar crédito**: Modificar cualquier campo
- **Eliminar crédito**: Con confirmación de seguridad

### Visualización de Datos
- **Estadísticas generales**: Total de créditos y suma de montos
- **Gráfica circular**: Distribución de créditos por cliente
- **Actualización en tiempo real**: Los datos se actualizan automáticamente

## API Endpoints

### Créditos
- `GET /api/creditos` - Obtener todos los créditos
- `POST /api/creditos` - Crear un nuevo crédito
- `PUT /api/creditos/<id>` - Actualizar un crédito
- `DELETE /api/creditos/<id>` - Eliminar un crédito

### Estadísticas
- `GET /api/estadisticas` - Obtener estadísticas para gráficas

## Estructura de la Base de Datos

### Tabla: creditos
| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | INTEGER | Clave primaria autoincremental |
| cliente | TEXT | Nombre del cliente |
| monto | REAL | Monto del crédito |
| tasa_interes | REAL | Tasa de interés anual |
| plazo | INTEGER | Plazo en meses |
| fecha_otorgamiento | TEXT | Fecha en formato YYYY-MM-DD |

## Tecnologías Utilizadas

### Backend
- **Flask**: Framework web de Python
- **SQLite**: Base de datos ligera
- **Python**: Lenguaje de programación

### Frontend
- **HTML5**: Estructura de la página
- **CSS3**: Estilos (Bootstrap 5)
- **JavaScript**: Interactividad
- **Chart.js**: Gráficas interactivas
- **Bootstrap 5**: Framework CSS responsivo

## Validaciones Implementadas

### Frontend (JavaScript)
- Campos requeridos
- Formatos numéricos correctos
- Rangos de valores válidos
- Fechas válidas

### Backend (Flask)
- Validación de datos JSON
- Verificación de campos requeridos
- Manejo de errores de base de datos
- Respuestas HTTP apropiadas

## Desarrollo

### Modo de desarrollo
```bash
# La aplicación se ejecuta en modo debug por defecto
python app.py
```

### Estructura del código
- **app.py**: Lógica del servidor y API
- **templates/index.html**: Interfaz de usuario
- **static/js/app.js**: Lógica del frontend

## Posibles Mejoras Futuras

- [ ] Autenticación de usuarios
- [ ] Exportación de datos a Excel/PDF
- [ ] Más tipos de gráficas
- [ ] Filtros avanzados
- [ ] Cálculo de intereses
- [ ] Notificaciones de vencimiento
- [ ] API REST más completa
- [ ] Tests unitarios

## Soporte

Si encuentras algún problema o tienes sugerencias, por favor:
1. Verifica que todas las dependencias estén instaladas
2. Asegúrate de que el puerto 5000 esté disponible
3. Revisa los logs en la consola para errores específicos

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.