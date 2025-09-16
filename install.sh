#!/bin/bash

# Script de Instalación Automática
# Sistema de Registro de Créditos
# Versión: 1.0.0

set -e  # Salir si cualquier comando falla

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir mensajes con colores
print_message() {
    echo -e "${2}${1}${NC}"
}

print_success() {
    print_message "✅ $1" "$GREEN"
}

print_error() {
    print_message "❌ $1" "$RED"
}

print_warning() {
    print_message "⚠️  $1" "$YELLOW"
}

print_info() {
    print_message "ℹ️  $1" "$BLUE"
}

# Banner de bienvenida
print_banner() {
    echo -e "${BLUE}"
    echo "╔══════════════════════════════════════════════════════════════╗"
    echo "║                                                              ║"
    echo "║           SISTEMA DE REGISTRO DE CRÉDITOS                   ║"
    echo "║                 Instalación Automática                      ║"
    echo "║                     Versión 1.0.0                          ║"
    echo "║                                                              ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

# Verificar si Python está instalado
check_python() {
    print_info "Verificando instalación de Python..."
    
    if command -v python3 &> /dev/null; then
        PYTHON_VERSION=$(python3 --version | cut -d' ' -f2)
        print_success "Python $PYTHON_VERSION encontrado"
        
        # Verificar versión mínima (3.8)
        PYTHON_MAJOR=$(echo $PYTHON_VERSION | cut -d'.' -f1)
        PYTHON_MINOR=$(echo $PYTHON_VERSION | cut -d'.' -f2)
        
        if [ "$PYTHON_MAJOR" -eq 3 ] && [ "$PYTHON_MINOR" -ge 8 ]; then
            print_success "Versión de Python compatible"
        else
            print_error "Se requiere Python 3.8 o superior. Versión actual: $PYTHON_VERSION"
            exit 1
        fi
    else
        print_error "Python 3 no está instalado"
        print_info "Por favor instala Python 3.8 o superior desde https://python.org"
        exit 1
    fi
}

# Verificar si pip está instalado
check_pip() {
    print_info "Verificando instalación de pip..."
    
    if command -v pip3 &> /dev/null; then
        PIP_VERSION=$(pip3 --version | cut -d' ' -f2)
        print_success "pip $PIP_VERSION encontrado"
    else
        print_error "pip no está instalado"
        print_info "Instalando pip..."
        python3 -m ensurepip --upgrade
        print_success "pip instalado correctamente"
    fi
}

# Crear entorno virtual
create_virtual_env() {
    print_info "Creando entorno virtual..."
    
    if [ -d "venv" ]; then
        print_warning "El entorno virtual ya existe"
        read -p "¿Deseas recrearlo? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            rm -rf venv
            python3 -m venv venv
            print_success "Entorno virtual recreado"
        else
            print_info "Usando entorno virtual existente"
        fi
    else
        python3 -m venv venv
        print_success "Entorno virtual creado"
    fi
}

# Activar entorno virtual
activate_virtual_env() {
    print_info "Activando entorno virtual..."
    source venv/bin/activate
    print_success "Entorno virtual activado"
}

# Instalar dependencias
install_dependencies() {
    print_info "Instalando dependencias de Python..."
    
    if [ -f "requirements.txt" ]; then
        pip install --upgrade pip
        pip install -r requirements.txt
        print_success "Dependencias instaladas correctamente"
    else
        print_error "Archivo requirements.txt no encontrado"
        exit 1
    fi
}

# Verificar estructura del proyecto
check_project_structure() {
    print_info "Verificando estructura del proyecto..."
    
    REQUIRED_FILES=("app.py" "requirements.txt" "templates/index.html" "static/js/app.js")
    
    for file in "${REQUIRED_FILES[@]}"; do
        if [ -f "$file" ]; then
            print_success "$file ✓"
        else
            print_error "Archivo requerido no encontrado: $file"
            exit 1
        fi
    done
}

# Crear directorios necesarios
create_directories() {
    print_info "Creando directorios necesarios..."
    
    DIRECTORIES=("logs" "backups" "temp")
    
    for dir in "${DIRECTORIES[@]}"; do
        if [ ! -d "$dir" ]; then
            mkdir -p "$dir"
            print_success "Directorio creado: $dir"
        else
            print_info "Directorio ya existe: $dir"
        fi
    done
}

# Configurar permisos
set_permissions() {
    print_info "Configurando permisos..."
    
    # Hacer ejecutables los scripts
    chmod +x install.sh 2>/dev/null || true
    chmod +x run.sh 2>/dev/null || true
    
    # Permisos para directorios
    chmod 755 logs backups temp 2>/dev/null || true
    
    print_success "Permisos configurados"
}

# Inicializar base de datos
init_database() {
    print_info "Inicializando base de datos..."
    
    # La base de datos se inicializa automáticamente al ejecutar la aplicación
    # Aquí solo verificamos que no haya conflictos
    
    if [ -f "creditos.db" ]; then
        print_warning "Base de datos ya existe"
        read -p "¿Deseas crear un backup antes de continuar? (Y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Nn]$ ]]; then
            BACKUP_NAME="backups/creditos_backup_$(date +%Y%m%d_%H%M%S).db"
            cp creditos.db "$BACKUP_NAME"
            print_success "Backup creado: $BACKUP_NAME"
        fi
    fi
    
    print_success "Base de datos lista"
}

# Crear script de ejecución
create_run_script() {
    print_info "Creando script de ejecución..."
    
    cat > run.sh << 'EOF'
#!/bin/bash

# Script para ejecutar el Sistema de Registro de Créditos

set -e

# Colores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Banner
echo -e "${BLUE}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║           SISTEMA DE REGISTRO DE CRÉDITOS                   ║"
echo "║                  Iniciando Servidor...                      ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Verificar entorno virtual
if [ ! -d "venv" ]; then
    echo "❌ Entorno virtual no encontrado. Ejecuta ./install.sh primero"
    exit 1
fi

# Activar entorno virtual
print_info "Activando entorno virtual..."
source venv/bin/activate

# Verificar dependencias
print_info "Verificando dependencias..."
python -c "import flask" 2>/dev/null || {
    echo "❌ Dependencias no instaladas. Ejecuta ./install.sh primero"
    exit 1
}

# Ejecutar aplicación
print_success "Iniciando servidor Flask..."
print_info "La aplicación estará disponible en: http://localhost:5000"
print_info "Presiona Ctrl+C para detener el servidor"
echo

# Ejecutar en modo desarrollo
export FLASK_ENV=development
export FLASK_DEBUG=True
python app.py
EOF

    chmod +x run.sh
    print_success "Script de ejecución creado: run.sh"
}

# Crear archivo de configuración de ejemplo
create_config_example() {
    print_info "Creando archivo de configuración de ejemplo..."
    
    cat > .env.example << 'EOF'
# Configuración del Sistema de Registro de Créditos
# Copia este archivo a .env y modifica los valores según sea necesario

# Configuración de Flask
FLASK_ENV=development
FLASK_DEBUG=True
SECRET_KEY=tu-clave-secreta-muy-segura-aqui

# Configuración de Base de Datos
DATABASE_URL=sqlite:///creditos.db

# Configuración de Logging
LOG_LEVEL=INFO
LOG_FILE=logs/creditos.log

# Configuración del Servidor
HOST=0.0.0.0
PORT=5000

# Configuración de Seguridad (para producción)
# CORS_ORIGINS=https://tu-dominio.com
# SSL_CERT_PATH=/path/to/cert.pem
# SSL_KEY_PATH=/path/to/key.pem
EOF

    print_success "Archivo de configuración de ejemplo creado: .env.example"
}

# Mostrar información post-instalación
show_post_install_info() {
    echo
    print_success "¡Instalación completada exitosamente!"
    echo
    print_info "Para ejecutar la aplicación:"
    echo "  ./run.sh"
    echo
    print_info "O manualmente:"
    echo "  source venv/bin/activate"
    echo "  python app.py"
    echo
    print_info "La aplicación estará disponible en:"
    echo "  http://localhost:5000"
    echo
    print_info "Archivos importantes:"
    echo "  📄 DOCUMENTACION.md - Documentación completa"
    echo "  📄 README.md - Información básica del proyecto"
    echo "  📄 .env.example - Ejemplo de configuración"
    echo "  📁 logs/ - Archivos de log"
    echo "  📁 backups/ - Respaldos de la base de datos"
    echo
    print_info "Para soporte técnico, consulta DOCUMENTACION.md"
    echo
}

# Función principal
main() {
    print_banner
    
    print_info "Iniciando instalación..."
    echo
    
    # Verificaciones previas
    check_python
    check_pip
    
    # Configuración del entorno
    create_virtual_env
    activate_virtual_env
    install_dependencies
    
    # Verificación del proyecto
    check_project_structure
    create_directories
    set_permissions
    
    # Configuración adicional
    init_database
    create_run_script
    create_config_example
    
    # Información final
    show_post_install_info
}

# Manejo de errores
trap 'print_error "Instalación interrumpida"; exit 1' INT TERM

# Verificar si el script se está ejecutando desde el directorio correcto
if [ ! -f "app.py" ]; then
    print_error "Este script debe ejecutarse desde el directorio raíz del proyecto"
    print_info "Asegúrate de estar en el directorio que contiene app.py"
    exit 1
fi

# Ejecutar instalación
main

exit 0