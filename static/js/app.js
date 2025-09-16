// Configuración de la aplicación
const CONFIG = {
    API_BASE_URL: '/api',
    ANIMATION_DURATION: 300,
    CHART_COLORS: {
        primary: '#3498db',
        success: '#2ecc71',
        warning: '#f39c12',
        danger: '#e74c3c',
        info: '#9b59b6'
    }
};

// Variables globales
let editingCreditoId = null;
let creditosChart = null;
let creditoToDelete = null;

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    // Configurar fecha por defecto (hoy)
    document.getElementById('fecha_otorgamiento').value = new Date().toISOString().split('T')[0];
    
    // Event listeners
    document.getElementById('creditoForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('cancelarBtn').addEventListener('click', cancelEdit);
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
    document.getElementById('cancelDeleteBtn').addEventListener('click', hideDeleteModal);
    
    // Cerrar modal al hacer clic fuera
    document.getElementById('deleteModal').addEventListener('click', function(e) {
        if (e.target === this) {
            hideDeleteModal();
        }
    });
    
    // Configurar controles de gráfico
    setupChartControls();
    
    // Configurar validación en tiempo real
    setupRealTimeValidation();
    
    // Cargar datos iniciales
    loadCreditos();
    updateEstadisticas();
});

// Función para configurar validación en tiempo real
function setupRealTimeValidation() {
    const inputs = {
        cliente: document.getElementById('cliente'),
        monto: document.getElementById('monto'),
        tasa_interes: document.getElementById('tasa_interes'),
        plazo: document.getElementById('plazo'),
        fecha_otorgamiento: document.getElementById('fecha_otorgamiento')
    };
    
    // Validar cliente
    inputs.cliente.addEventListener('input', function() {
        const value = this.value.trim();
        if (value.length > 0 && value.length < 2) {
            this.style.borderColor = '#ef4444';
            showFieldError(this, 'Mínimo 2 caracteres');
        } else if (value.length > 100) {
            this.style.borderColor = '#ef4444';
            showFieldError(this, 'Máximo 100 caracteres');
        } else {
            this.style.borderColor = '#22c55e';
            hideFieldError(this);
        }
    });
    
    // Validar monto
    inputs.monto.addEventListener('input', function() {
        const value = parseFloat(this.value);
        if (this.value && (value <= 0 || value > 10000000)) {
            this.style.borderColor = '#ef4444';
            if (value <= 0) {
                showFieldError(this, 'Debe ser mayor a $0');
            } else {
                showFieldError(this, 'Máximo $10,000,000');
            }
        } else if (this.value) {
            this.style.borderColor = '#22c55e';
            hideFieldError(this);
        }
    });
    
    // Validar tasa de interés
    inputs.tasa_interes.addEventListener('input', function() {
        const value = parseFloat(this.value);
        if (this.value && (value < 0 || value > 100)) {
            this.style.borderColor = '#ef4444';
            showFieldError(this, 'Entre 0% y 100%');
        } else if (this.value) {
            this.style.borderColor = '#22c55e';
            hideFieldError(this);
        }
    });
    
    // Validar plazo
    inputs.plazo.addEventListener('input', function() {
        const value = parseInt(this.value);
        if (this.value && (value <= 0 || value > 360)) {
            this.style.borderColor = '#ef4444';
            if (value <= 0) {
                showFieldError(this, 'Debe ser mayor a 0');
            } else {
                showFieldError(this, 'Máximo 360 meses');
            }
        } else if (this.value) {
            this.style.borderColor = '#22c55e';
            hideFieldError(this);
        }
    });
    
    // Validar fecha
    inputs.fecha_otorgamiento.addEventListener('change', function() {
        const fecha = new Date(this.value);
        const hoy = new Date();
        hoy.setHours(23, 59, 59, 999);
        
        if (this.value && fecha > hoy) {
            this.style.borderColor = '#ef4444';
            showFieldError(this, 'No puede ser futura');
        } else if (this.value) {
            this.style.borderColor = '#22c55e';
            hideFieldError(this);
        }
    });
    
    // Establecer fecha máxima como hoy
    const today = new Date().toISOString().split('T')[0];
    inputs.fecha_otorgamiento.setAttribute('max', today);
}

// Función para mostrar error en campo
function showFieldError(input, message) {
    let errorDiv = input.parentNode.querySelector('.field-error');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.style.cssText = 'color: #ef4444; font-size: 0.8em; margin-top: 4px; display: flex; align-items: center; gap: 4px;';
        input.parentNode.appendChild(errorDiv);
    }
    errorDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${message}`;
}

// Función para ocultar error en campo
function hideFieldError(input) {
    const errorDiv = input.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
    input.style.borderColor = '';
}

// Función para obtener créditos de la API
async function getCreditos() {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/creditos`);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error al cargar créditos:', error);
        showAlert('Error al cargar los créditos', 'danger');
        return [];
    }
}

// Función para guardar crédito en la API
async function saveCredito(credito) {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/creditos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credito)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.errores ? result.errores.join(', ') : result.error);
        }
        
        return result.credito;
    } catch (error) {
        console.error('Error al guardar crédito:', error);
        showAlert(`Error al guardar crédito: ${error.message}`, 'danger');
        throw error;
    }
}

// Función para actualizar crédito en la API
async function updateCredito(id, credito) {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/creditos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credito)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.errores ? result.errores.join(', ') : result.error);
        }
        
        return result.credito;
    } catch (error) {
        console.error('Error al actualizar crédito:', error);
        showAlert(`Error al actualizar crédito: ${error.message}`, 'danger');
        throw error;
    }
}

// Función para eliminar crédito de la API
async function deleteCredito(id) {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/creditos/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error);
        }
        
        return result;
    } catch (error) {
        console.error('Error al eliminar crédito:', error);
        showAlert(`Error al eliminar crédito: ${error.message}`, 'danger');
        throw error;
    }
}

// Función para generar ID único
function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

// Los datos de ejemplo ahora se manejan desde el backend
// Esta función se mantiene para compatibilidad pero no hace nada
function addSampleData() {
    // Los datos de ejemplo se pueden agregar directamente desde la interfaz
    // o mediante scripts de inicialización del backend
}

// Función para mostrar alertas con animación
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alertContainer');
    const alertDiv = document.createElement('div');
    
    const iconMap = {
        success: 'fas fa-check-circle',
        danger: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle'
    };
    
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerHTML = `
        <i class="${iconMap[type]}"></i>
        ${message}
        <button type="button" class="btn" onclick="this.parentElement.remove()" style="margin-left: auto; background: none; padding: 0; font-size: 1.2rem;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    alertContainer.appendChild(alertDiv);
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => alertDiv.remove(), 300);
        }
    }, 5000);
}

// Función para manejar el envío del formulario
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const creditoData = {
        cliente: formData.get('cliente').trim(),
        monto: parseFloat(formData.get('monto')),
        tasa_interes: parseFloat(formData.get('tasa_interes')),
        plazo: parseInt(formData.get('plazo')),
        fecha_otorgamiento: formData.get('fecha_otorgamiento')
    };
    
    // Validaciones
    if (!validateForm(creditoData)) {
        return;
    }
    
    try {
        if (editingCreditoId) {
            // Actualizar crédito existente
            await updateCredito(editingCreditoId, creditoData);
            showAlert('Crédito actualizado exitosamente', 'success');
        } else {
            // Crear nuevo crédito
            await saveCredito(creditoData);
            showAlert('Crédito registrado exitosamente', 'success');
        }
        
        resetForm();
        loadCreditos();
        updateEstadisticas();
        updateChart(currentDataType, currentChartType);
    } catch (error) {
        // El error ya se maneja en las funciones individuales
    }
}

// Función para validar el formulario
function validateForm(data) {
    // Validar cliente
    if (!data.cliente || data.cliente.trim().length < 2) {
        showAlert('❌ El nombre del cliente debe tener al menos 2 caracteres', 'warning');
        return false;
    } else if (data.cliente.trim().length > 100) {
        showAlert('❌ El nombre del cliente no puede exceder 100 caracteres', 'warning');
        return false;
    }
    
    // Validar monto
    if (data.monto <= 0) {
        showAlert('❌ El monto debe ser mayor a $0', 'warning');
        return false;
    } else if (data.monto < 1) {
        showAlert('❌ El monto mínimo es $1', 'warning');
        return false;
    } else if (data.monto > 10000000) {
        showAlert('❌ El monto máximo permitido es $10,000,000', 'warning');
        return false;
    }
    
    // Validar tasa de interés
    if (data.tasa_interes < 0 || data.tasa_interes > 100) {
        showAlert('❌ La tasa de interés debe estar entre 0% y 100%', 'warning');
        return false;
    }
    
    // Validar plazo
    if (data.plazo <= 0) {
        showAlert('❌ El plazo debe ser mayor a 0 meses', 'warning');
        return false;
    } else if (data.plazo > 360) {
        showAlert('❌ El plazo máximo permitido es 360 meses (30 años)', 'warning');
        return false;
    }
    
    // Validar fecha
    if (!data.fecha_otorgamiento) {
        showAlert('❌ La fecha de otorgamiento es requerida', 'warning');
        return false;
    }
    
    // Validar que la fecha no sea futura
    const fechaCredito = new Date(data.fecha_otorgamiento);
    const hoy = new Date();
    hoy.setHours(23, 59, 59, 999); // Permitir hasta el final del día actual
    
    if (isNaN(fechaCredito.getTime())) {
        showAlert('❌ La fecha de otorgamiento no es válida', 'warning');
        return false;
    } else if (fechaCredito > hoy) {
        showAlert('❌ La fecha de otorgamiento no puede ser futura. Máximo: hoy', 'warning');
        return false;
    } else {
        // Validar que no sea muy antigua (más de 50 años)
        const fechaMinima = new Date();
        fechaMinima.setFullYear(fechaMinima.getFullYear() - 50);
        if (fechaCredito < fechaMinima) {
            showAlert('❌ La fecha de otorgamiento no puede ser anterior a ' + fechaMinima.getFullYear(), 'warning');
            return false;
        }
    }
    
    return true;
}

// Función para cargar la lista de créditos con animación
async function loadCreditos() {
    const creditos = await getCreditos();
    const tbody = document.getElementById('creditosTableBody');
    
    // Animación de carga
    tbody.style.opacity = '0.5';
    
    setTimeout(() => {
        tbody.innerHTML = '';
        
        if (creditos.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                        <i class="fas fa-inbox" style="font-size: 2rem; margin-bottom: 1rem; display: block;"></i>
                        No hay créditos registrados
                    </td>
                </tr>
            `;
        } else {
            creditos.forEach((credito, index) => {
                const row = document.createElement('tr');
                row.style.animationDelay = `${index * 0.1}s`;
                row.innerHTML = `
                    <td><strong>${credito.cliente}</strong></td>
                    <td><span style="color: var(--success-color); font-weight: 600;">$${credito.monto.toLocaleString('es-MX', {minimumFractionDigits: 2})}</span></td>
                    <td>${credito.tasa_interes}%</td>
                    <td>${credito.plazo} meses</td>
                    <td>${formatDate(credito.fecha_otorgamiento)}</td>
                    <td>
                        <div class="btn-group">
                            <button class="btn btn-sm btn-warning" onclick="editCredito('${credito.id}')" title="Editar crédito">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="showDeleteModal('${credito.id}')" title="Eliminar crédito">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
        }
        
        tbody.style.opacity = '1';
    }, 200);
    
    // Actualizar gráfico usando la nueva función
    updateChart(currentDataType, currentChartType);
}

// Función para formatear fecha
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Función para actualizar estadísticas y gráfica
async function updateEstadisticas() {
    const creditos = await getCreditos();
    
    // Calcular estadísticas
    const totalCreditos = creditos.length;
    const sumaTotal = creditos.reduce((sum, credito) => sum + credito.monto, 0);
    const promedioMonto = totalCreditos > 0 ? sumaTotal / totalCreditos : 0;
    
    // Actualizar contadores con animación
    animateValue('totalCreditos', 0, totalCreditos, 1000);
    animateValue('sumaTotal', 0, sumaTotal, 1000, '$');
    animateValue('promedioMonto', 0, promedioMonto, 1000, '$');
    
    // Actualizar gráfica
    updateChart(creditos);
}

// Función para animar valores numéricos
function animateValue(elementId, start, end, duration, prefix = '') {
    const element = document.getElementById(elementId);
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = start + (end - start) * easeOutQuart(progress);
        
        if (prefix === '$') {
            element.textContent = prefix + current.toLocaleString('es-MX', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        } else {
            element.textContent = prefix + Math.round(current).toLocaleString('es-MX');
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Función de easing para animaciones suaves
function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
}

/**
 * Variables globales para el control de gráficos
 * @type {string} currentDataType - Tipo de datos actual ('cliente', 'rango', 'tiempo')
 * @type {string} currentChartType - Tipo de gráfico actual ('bar', 'line', 'pie', 'doughnut')
 */
let currentDataType = 'cliente';
let currentChartType = 'bar';

// Función para configurar controles de gráfico
function setupChartControls() {
    // Controles de datos
    const porClienteBtn = document.getElementById('porClienteBtn');
    const porRangoBtn = document.getElementById('porRangoBtn');
    const porTiempoBtn = document.getElementById('porTiempoBtn');
    
    // Control de tipo de gráfico
    const chartTypeSelect = document.getElementById('chartTypeSelect');
    
    // Event listeners para botones de datos
    if (porClienteBtn) {
        porClienteBtn.addEventListener('click', function() {
            setActiveDataButton(this);
            currentDataType = 'cliente';
            updateChart(currentDataType, currentChartType);
        });
    }
    
    if (porRangoBtn) {
        porRangoBtn.addEventListener('click', function() {
            setActiveDataButton(this);
            currentDataType = 'rango';
            updateChart(currentDataType, currentChartType);
        });
    }
    
    if (porTiempoBtn) {
        porTiempoBtn.addEventListener('click', function() {
            setActiveDataButton(this);
            currentDataType = 'tiempo';
            updateChart(currentDataType, currentChartType);
        });
    }
    
    // Event listener para selector de tipo de gráfico
    if (chartTypeSelect) {
        chartTypeSelect.addEventListener('change', function() {
            currentChartType = this.value;
            updateChart(currentDataType, currentChartType);
        });
    }
}

// Función auxiliar para manejar botones activos
function setActiveDataButton(activeButton) {
    document.querySelectorAll('.chart-control-btn').forEach(btn => btn.classList.remove('active'));
    activeButton.classList.add('active');
}

/**
 * Obtiene la distribución de créditos agrupados por cliente
 * @returns {Promise<Array>} Array con objetos que contienen cliente y total_creditos
 */
async function getDistribucionCliente() {
    try {
        const response = await fetch('/api/creditos/distribucion/cliente');
        if (!response.ok) {
            throw new Error('Error al obtener distribución por cliente');
        }
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al cargar distribución por cliente', 'error');
        return [];
    }
}

/**
 * Obtiene la distribución de créditos agrupados por rangos de montos
 * @returns {Promise<Array>} Array con objetos que contienen rango y total_creditos
 */
async function getDistribucionRango() {
    try {
        const response = await fetch('/api/creditos/distribucion/rango');
        if (!response.ok) {
            throw new Error('Error al obtener distribución por rango');
        }
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al cargar distribución por rango', 'error');
        return [];
    }
}

/**
 * Obtiene la distribución de créditos agrupados por períodos de tiempo (últimos 12 meses)
 * @returns {Promise<Array>} Array con objetos que contienen periodo y total_creditos
 */
async function getDistribucionTiempo() {
    try {
        const response = await fetch('/api/creditos/distribucion/tiempo');
        if (!response.ok) {
            throw new Error('Error al obtener distribución por tiempo');
        }
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al cargar distribución por tiempo', 'error');
        return [];
    }
}

// Función para actualizar la gráfica con soporte para múltiples tipos
async function updateChart(dataType = 'cliente', chartType = 'bar') {
    let datos = [];
    let titulo = 'Distribución de Créditos';
    let labels = [];
    let values = [];
    let labelDataset = 'Cantidad';
    
    try {
        // Obtener datos según el tipo seleccionado
        switch (dataType) {
            case 'cliente':
                datos = await getDistribucionCliente();
                if (!datos || datos.length === 0) {
                    mostrarGraficoVacio();
                    return;
                }
                titulo = 'Distribución de Créditos por Cliente';
                labels = datos.map(item => item.cliente);
                values = datos.map(item => item.total_monto);
                labelDataset = 'Monto Total ($)';
                break;
                
            case 'rango':
                datos = await getDistribucionRango();
                if (!datos || datos.length === 0) {
                    mostrarGraficoVacio();
                    return;
                }
                titulo = 'Distribución de Créditos por Rango de Montos';
                labels = datos.map(item => item.rango);
                values = datos.map(item => item.cantidad);
                labelDataset = 'Cantidad de Créditos';
                break;
                
            case 'tiempo':
                datos = await getDistribucionTiempo();
                if (!datos || datos.length === 0) {
                    mostrarGraficoVacio();
                    return;
                }
                titulo = 'Distribución de Créditos por Tiempo';
                labels = datos.map(item => item.periodo);
                values = datos.map(item => item.cantidad);
                labelDataset = 'Cantidad de Créditos';
                break;
                
            default:
                // Vista por defecto - usar créditos existentes
                const creditos = await getCreditos();
                if (!creditos || creditos.length === 0) {
                    mostrarGraficoVacio();
                    return;
                }
                
                // Agrupar créditos por cliente
                const clienteData = {};
                creditos.forEach(credito => {
                    if (clienteData[credito.cliente]) {
                        clienteData[credito.cliente] += credito.monto;
                    } else {
                        clienteData[credito.cliente] = credito.monto;
                    }
                });
                
                labels = Object.keys(clienteData);
                values = Object.values(clienteData);
                labelDataset = 'Monto Total ($)';
                titulo = 'Distribución de Créditos por Cliente';
        }
        
        if (labels.length === 0) {
            mostrarGraficoVacio();
            return;
        }
        
        const ctx = document.getElementById('creditosChart').getContext('2d');
        
        // Destruir gráfico anterior si existe
        if (creditosChart) {
            creditosChart.destroy();
        }
        
        // Generar colores dinámicos
        const colors = generateColors(labels.length);
        
        // Configuración específica según el tipo de gráfico
        const chartConfig = getChartConfig(chartType, labels, values, colors, titulo, labelDataset, dataType);
        
        // Crear nueva gráfica
        creditosChart = new Chart(ctx, chartConfig);
        
    } catch (error) {
        console.error('Error al actualizar gráfico:', error);
        mostrarGraficoVacio();
    }
}

// Función para mostrar gráfico vacío
function mostrarGraficoVacio() {
    const ctx = document.getElementById('creditosChart').getContext('2d');
    if (creditosChart) {
        creditosChart.destroy();
    }
    
    creditosChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Sin datos'],
            datasets: [{
                label: 'Créditos',
                data: [0],
                backgroundColor: 'rgba(156, 163, 175, 0.5)',
                borderColor: 'rgba(156, 163, 175, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'No hay datos disponibles'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

/**
 * Genera colores dinámicos para los gráficos
 * @param {number} count - Número de colores a generar
 * @returns {Object} Objeto con arrays de colores de fondo y borde
 */
function generateColors(count) {
    // Paleta de colores base para los gráficos
    const baseColors = [
        'rgba(59, 130, 246, 0.8)',   // Azul
        'rgba(16, 185, 129, 0.8)',   // Verde
        'rgba(245, 158, 11, 0.8)',   // Amarillo
        'rgba(239, 68, 68, 0.8)',    // Rojo
        'rgba(139, 92, 246, 0.8)',   // Púrpura
        'rgba(236, 72, 153, 0.8)',   // Rosa
        'rgba(6, 182, 212, 0.8)',    // Cian
        'rgba(34, 197, 94, 0.8)'     // Verde lima
    ];
    
    // Colores de borde correspondientes (opacidad completa)
    const borderColors = [
        'rgba(59, 130, 246, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(245, 158, 11, 1)',
        'rgba(239, 68, 68, 1)',
        'rgba(139, 92, 246, 1)',
        'rgba(236, 72, 153, 1)',
        'rgba(6, 182, 212, 1)',
        'rgba(34, 197, 94, 1)'
    ];
    
    const background = [];
    const border = [];
    
    // Generar colores ciclando a través de la paleta base
    for (let i = 0; i < count; i++) {
        background.push(baseColors[i % baseColors.length]);
        border.push(borderColors[i % borderColors.length]);
    }
    
    return { background, border };
}

/**
 * Configuraciones específicas para cada tipo de gráfico
 */
const CHART_CONFIGS = {
    bar: {
        type: 'bar',
        requiresScales: true,
        showLegend: false
    },
    line: {
        type: 'line',
        requiresScales: true,
        showLegend: false,
        datasetOptions: {
            fill: false,
            tension: 0.1
        }
    },
    pie: {
        type: 'pie',
        requiresScales: false,
        showLegend: true,
        legendPosition: 'bottom'
    },
    doughnut: {
        type: 'doughnut',
        requiresScales: false,
        showLegend: true,
        legendPosition: 'bottom'
    }
};

/**
 * Genera la configuración base para un dataset de Chart.js
 * @param {Array} values - Valores de los datos
 * @param {Object} colors - Colores de fondo y borde
 * @param {string} label - Etiqueta del dataset
 * @param {Object} additionalOptions - Opciones adicionales específicas del tipo
 * @returns {Object} Configuración del dataset
 */
function createDataset(values, colors, label, additionalOptions = {}) {
    return {
        label: label,
        data: values,
        backgroundColor: colors.background,
        borderColor: colors.border,
        borderWidth: 1,
        ...additionalOptions
    };
}

/**
 * Genera las opciones de escalas para gráficos que las requieren
 * @param {string} dataType - Tipo de datos para formateo
 * @returns {Object} Configuración de escalas
 */
function createScalesConfig(dataType) {
    return {
        y: {
            beginAtZero: true,
            ticks: {
                callback: function(value) {
                    // Formatear valores monetarios para ciertos tipos de datos
                    if (dataType === 'cliente' || dataType === 'default') {
                        return '$' + value.toLocaleString();
                    }
                    return value;
                }
            }
        }
    };
}

/**
 * Obtiene la configuración completa del gráfico según el tipo especificado
 * @param {string} chartType - Tipo de gráfico ('bar', 'line', 'pie', 'doughnut')
 * @param {Array} labels - Etiquetas para el eje X
 * @param {Array} values - Valores de los datos
 * @param {Object} colors - Colores de fondo y borde
 * @param {string} titulo - Título del gráfico
 * @param {string} labelDataset - Etiqueta del dataset
 * @param {string} dataType - Tipo de datos para formateo
 * @returns {Object} Configuración completa de Chart.js
 */
function getChartConfig(chartType, labels, values, colors, titulo, labelDataset, dataType) {
    const config = CHART_CONFIGS[chartType] || CHART_CONFIGS.bar;
    
    // Crear dataset con opciones específicas del tipo
    const dataset = createDataset(values, colors, labelDataset, config.datasetOptions);
    
    // Configuración base del gráfico
    const chartConfig = {
        type: config.type,
        data: {
            labels: labels,
            datasets: [dataset]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: titulo,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: config.showLegend,
                    position: config.legendPosition || 'top'
                }
            }
        }
    };
    
    // Agregar escalas si el tipo de gráfico las requiere
    if (config.requiresScales) {
        chartConfig.options.scales = createScalesConfig(dataType);
    }
    
    return chartConfig;
}

function updateChartWithData(creditos) {
    const ctx = document.getElementById('creditosChart').getContext('2d');
    
    // Destruir gráfica anterior si existe
    if (creditosChart) {
        creditosChart.destroy();
    }
    
    if (creditos.length === 0) {
        // Mostrar mensaje cuando no hay datos
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.font = '16px Inter';
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText('No hay datos para mostrar', ctx.canvas.width / 2, ctx.canvas.height / 2);
        return;
    }
    
    if (currentChartType === 'cliente') {
        updateChartByCliente(creditos, ctx);
    } else if (currentChartType === 'monto') {
        updateChartByMonto(creditos, ctx);
    }
}

function updateChartByCliente(creditos, ctx) {
    // Agrupar por cliente
    const creditosPorCliente = creditos.reduce((acc, credito) => {
        if (!acc[credito.cliente]) {
            acc[credito.cliente] = {
                cliente: credito.cliente,
                cantidad: 0,
                total_monto: 0
            };
        }
        acc[credito.cliente].cantidad++;
        acc[credito.cliente].total_monto += credito.monto;
        return acc;
    }, {});
    
    const data = Object.values(creditosPorCliente);
    const labels = data.map(item => item.cliente);
    const valores = data.map(item => item.total_monto);
    
    // Colores modernos y atractivos
    const colors = [
        '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
        '#06B6D4', '#F97316', '#84CC16', '#EC4899', '#6366F1'
    ];
    
    creditosChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Monto Total',
                data: valores,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 3,
                borderColor: '#ffffff',
                hoverBorderWidth: 5,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        font: {
                            family: 'Inter',
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleFont: {
                        family: 'Inter',
                        size: 14
                    },
                    bodyFont: {
                        family: 'Inter',
                        size: 12
                    },
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${context.label}: $${value.toLocaleString('es-MX')} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}

function updateChartByMonto(creditos, ctx) {
    // Definir rangos de montos
    const rangos = [
        { min: 0, max: 10000, label: '$0 - $10,000' },
        { min: 10001, max: 50000, label: '$10,001 - $50,000' },
        { min: 50001, max: 100000, label: '$50,001 - $100,000' },
        { min: 100001, max: 500000, label: '$100,001 - $500,000' },
        { min: 500001, max: Infinity, label: 'Más de $500,000' }
    ];
    
    // Contar créditos por rango
    const rangoData = rangos.map(rango => {
        return creditos.filter(credito => {
            const monto = parseFloat(credito.monto);
            return monto >= rango.min && monto <= rango.max;
        }).length;
    });
    
    const labels = rangos.map(r => r.label);
    
    creditosChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Cantidad de Créditos',
                data: rangoData,
                backgroundColor: 'rgba(34, 197, 94, 0.8)',
                borderColor: 'rgba(34, 197, 94, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                title: {
                    display: true,
                    text: 'Distribución de Créditos por Rango de Montos'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + ' créditos';
                        }
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}

// Función para editar un crédito
async function editCredito(id) {
    const creditos = await getCreditos();
    const credito = creditos.find(c => c.id === id);
    
    if (credito) {
        // Llenar el formulario con los datos del crédito
        document.getElementById('cliente').value = credito.cliente;
        document.getElementById('monto').value = credito.monto;
        document.getElementById('tasa_interes').value = credito.tasa_interes;
        document.getElementById('plazo').value = credito.plazo;
        document.getElementById('fecha_otorgamiento').value = credito.fecha_otorgamiento;
        
        // Cambiar el estado del formulario a modo edición
        editingCreditoId = id;
        document.getElementById('formTitle').textContent = '✏️ Editar Crédito';
        document.getElementById('submitText').textContent = 'Actualizar Crédito';
        document.getElementById('cancelarBtn').style.display = 'inline-flex';
        
        // Agregar indicador visual de modo edición
        const form = document.getElementById('creditoForm');
        const card = form.closest('.card');
        card.style.border = '2px solid #f59e0b';
        card.style.boxShadow = '0 0 20px rgba(245, 158, 11, 0.3)';
        
        // Agregar mensaje informativo
        showAlert('Modo edición activado. Modifica los campos y haz clic en "Actualizar Crédito".', 'warning');
        
        // Scroll al formulario con animación suave
        document.querySelector('.card').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        // Enfocar el primer campo
        setTimeout(() => {
            document.getElementById('cliente').focus();
        }, 500);
    }
}

// Función para cancelar la edición
function cancelEdit() {
    resetForm();
    showAlert('Edición cancelada', 'warning');
}

// Función para resetear el formulario
function resetForm() {
    document.getElementById('creditoForm').reset();
    document.getElementById('fecha_otorgamiento').value = new Date().toISOString().split('T')[0];
    editingCreditoId = null;
    document.getElementById('formTitle').textContent = '➕ Registrar Nuevo Crédito';
    document.getElementById('submitText').textContent = 'Registrar Crédito';
    document.getElementById('cancelarBtn').style.display = 'none';
    
    // Resetear estilos del formulario
    const form = document.getElementById('creditoForm');
    const card = form.closest('.card');
    card.style.border = '';
    card.style.boxShadow = '';
}

// Función para mostrar modal de eliminación
function showDeleteModal(id) {
    creditoToDelete = id;
    document.getElementById('deleteModal').classList.add('show');
}

// Función para ocultar modal de eliminación
function hideDeleteModal() {
    document.getElementById('deleteModal').classList.remove('show');
    creditoToDelete = null;
}

// Función para confirmar la eliminación
async function confirmDelete() {
    if (!creditoToDelete) return;
    
    try {
        await deleteCredito(creditoToDelete);
        loadCreditos();
        updateEstadisticas();
        updateChart(currentDataType, currentChartType);
        showAlert('Crédito eliminado exitosamente', 'success');
    } catch (error) {
        // El error ya se maneja en deleteCredito
    }
    
    hideDeleteModal();
}

// Agregar estilos CSS adicionales para animaciones
const additionalStyles = `
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(-100%);
            opacity: 0;
        }
    }
    
    .table tbody tr {
        animation: fadeInUp 0.5s ease forwards;
        opacity: 0;
        transform: translateY(20px);
    }
    
    @keyframes fadeInUp {
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .stat-card {
        animation: bounceIn 0.6s ease;
    }
    
    @keyframes bounceIn {
        0% {
            transform: scale(0.3);
            opacity: 0;
        }
        50% {
            transform: scale(1.05);
        }
        70% {
            transform: scale(0.9);
        }
        100% {
            transform: scale(1);
            opacity: 1;
        }
    }
`;

// Agregar estilos al documento
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);