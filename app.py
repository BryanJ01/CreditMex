#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Sistema de Registro de Créditos - Backend Flask

Este módulo implementa una API REST completa para la gestión de créditos
financieros utilizando Flask y SQLite.

Autor: Sistema de Créditos
Versión: 1.0.0
Fecha: 2024
"""

import os
import sqlite3
import logging
from datetime import datetime
from typing import Dict, List, Optional, Tuple

from flask import Flask, request, jsonify, render_template, g
from flask_cors import CORS
from werkzeug.exceptions import BadRequest, NotFound, InternalServerError

# Configuración de logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('creditos.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Configuración de la aplicación
app = Flask(__name__)
app.config['SECRET_KEY'] = 'creditos-sistema-2024'
app.config['DATABASE'] = 'creditos.db'
app.config['JSON_AS_ASCII'] = False

# Habilitar CORS para desarrollo
CORS(app)

# Constantes
DATABASE_SCHEMA = '''
CREATE TABLE IF NOT EXISTS creditos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT NOT NULL,
    monto REAL NOT NULL CHECK(monto > 0),
    tasa_interes REAL NOT NULL CHECK(tasa_interes >= 0 AND tasa_interes <= 100),
    plazo INTEGER NOT NULL CHECK(plazo > 0),
    fecha_otorgamiento TEXT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cliente ON creditos(cliente);
CREATE INDEX IF NOT EXISTS idx_fecha_otorgamiento ON creditos(fecha_otorgamiento);
'''

class DatabaseManager:
    """Gestor de base de datos SQLite para el sistema de créditos."""
    
    @staticmethod
    def get_db() -> sqlite3.Connection:
        """Obtiene una conexión a la base de datos."""
        if 'db' not in g:
            g.db = sqlite3.connect(app.config['DATABASE'])
            g.db.row_factory = sqlite3.Row
        return g.db
    
    @staticmethod
    def close_db(error=None) -> None:
        """Cierra la conexión a la base de datos."""
        db = g.pop('db', None)
        if db is not None:
            db.close()
    
    @staticmethod
    def init_db() -> None:
        """Inicializa la base de datos con el esquema."""
        try:
            db = DatabaseManager.get_db()
            db.executescript(DATABASE_SCHEMA)
            db.commit()
            logger.info("Base de datos inicializada correctamente")
        except Exception as e:
            logger.error(f"Error al inicializar la base de datos: {e}")
            raise

class CreditoValidator:
    """Validador para datos de créditos."""
    
    @staticmethod
    def validate_credito_data(data: Dict) -> Tuple[bool, List[str]]:
        """Valida los datos de un crédito.
        
        Args:
            data: Diccionario con los datos del crédito
            
        Returns:
            Tupla con (es_válido, lista_de_errores)
        """
        errors = []
        
        # Validar cliente
        if not data.get('cliente') or not data['cliente'].strip():
            errors.append("El nombre del cliente es requerido")
        elif len(data['cliente'].strip()) < 2:
            errors.append("El nombre del cliente debe tener al menos 2 caracteres")
        
        # Validar monto
        try:
            monto = float(data.get('monto', 0))
            if monto <= 0:
                errors.append("El monto debe ser mayor a 0")
            elif monto > 10000000:  # 10 millones
                errors.append("El monto no puede exceder $10,000,000")
        except (ValueError, TypeError):
            errors.append("El monto debe ser un número válido")
        
        # Validar tasa de interés
        try:
            tasa = float(data.get('tasa_interes', 0))
            if tasa < 0 or tasa > 100:
                errors.append("La tasa de interés debe estar entre 0% y 100%")
        except (ValueError, TypeError):
            errors.append("La tasa de interés debe ser un número válido")
        
        # Validar plazo
        try:
            plazo = int(data.get('plazo', 0))
            if plazo <= 0:
                errors.append("El plazo debe ser mayor a 0 meses")
            elif plazo > 360:  # 30 años
                errors.append("El plazo no puede exceder 360 meses")
        except (ValueError, TypeError):
            errors.append("El plazo debe ser un número entero válido")
        
        # Validar fecha de otorgamiento
        fecha_str = data.get('fecha_otorgamiento', '')
        if not fecha_str:
            errors.append("La fecha de otorgamiento es requerida")
        else:
            try:
                fecha = datetime.strptime(fecha_str, '%Y-%m-%d')
                if fecha.date() > datetime.now().date():
                    errors.append("La fecha de otorgamiento no puede ser futura")
            except ValueError:
                errors.append("La fecha debe tener el formato YYYY-MM-DD")
        
        return len(errors) == 0, errors

class CreditoService:
    """Servicio para operaciones CRUD de créditos."""
    
    @staticmethod
    def crear_credito(data: Dict) -> Dict:
        """Crea un nuevo crédito.
        
        Args:
            data: Datos del crédito
            
        Returns:
            Diccionario con el crédito creado
        """
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        cursor.execute(
            '''INSERT INTO creditos (cliente, monto, tasa_interes, plazo, fecha_otorgamiento)
               VALUES (?, ?, ?, ?, ?)''',
            (data['cliente'].strip(), data['monto'], data['tasa_interes'], 
             data['plazo'], data['fecha_otorgamiento'])
        )
        
        credito_id = cursor.lastrowid
        db.commit()
        
        logger.info(f"Crédito creado con ID: {credito_id}")
        return CreditoService.obtener_credito(credito_id)
    
    @staticmethod
    def obtener_creditos() -> List[Dict]:
        """Obtiene todos los créditos.
        
        Returns:
            Lista de créditos
        """
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        cursor.execute(
            '''SELECT id, cliente, monto, tasa_interes, plazo, fecha_otorgamiento,
                      fecha_creacion, fecha_actualizacion
               FROM creditos ORDER BY fecha_creacion DESC'''
        )
        
        creditos = [dict(row) for row in cursor.fetchall()]
        logger.info(f"Obtenidos {len(creditos)} créditos")
        return creditos
    
    @staticmethod
    def obtener_credito(credito_id: int) -> Optional[Dict]:
        """Obtiene un crédito por ID.
        
        Args:
            credito_id: ID del crédito
            
        Returns:
            Diccionario con el crédito o None si no existe
        """
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        cursor.execute(
            '''SELECT id, cliente, monto, tasa_interes, plazo, fecha_otorgamiento,
                      fecha_creacion, fecha_actualizacion
               FROM creditos WHERE id = ?''',
            (credito_id,)
        )
        
        row = cursor.fetchone()
        return dict(row) if row else None
    
    @staticmethod
    def actualizar_credito(credito_id: int, data: Dict) -> Optional[Dict]:
        """Actualiza un crédito existente.
        
        Args:
            credito_id: ID del crédito
            data: Nuevos datos del crédito
            
        Returns:
            Diccionario con el crédito actualizado o None si no existe
        """
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        cursor.execute(
            '''UPDATE creditos 
               SET cliente = ?, monto = ?, tasa_interes = ?, plazo = ?, 
                   fecha_otorgamiento = ?, fecha_actualizacion = CURRENT_TIMESTAMP
               WHERE id = ?''',
            (data['cliente'].strip(), data['monto'], data['tasa_interes'],
             data['plazo'], data['fecha_otorgamiento'], credito_id)
        )
        
        if cursor.rowcount == 0:
            return None
        
        db.commit()
        logger.info(f"Crédito {credito_id} actualizado")
        return CreditoService.obtener_credito(credito_id)
    
    @staticmethod
    def eliminar_credito(credito_id: int) -> bool:
        """Elimina un crédito.
        
        Args:
            credito_id: ID del crédito
            
        Returns:
            True si se eliminó, False si no existía
        """
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        cursor.execute('DELETE FROM creditos WHERE id = ?', (credito_id,))
        
        if cursor.rowcount == 0:
            return False
        
        db.commit()
        logger.info(f"Crédito {credito_id} eliminado")
        return True
    
    @staticmethod
    def obtener_estadisticas() -> Dict:
        """Obtiene estadísticas de los créditos.
        
        Returns:
            Diccionario con estadísticas
        """
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        # Estadísticas generales
        cursor.execute(
            '''SELECT COUNT(*) as total_creditos,
                      COALESCE(SUM(monto), 0) as suma_montos,
                      COALESCE(AVG(monto), 0) as promedio_monto,
                      COALESCE(AVG(tasa_interes), 0) as promedio_tasa
               FROM creditos'''
        )
        stats = dict(cursor.fetchone())
        
        # Créditos por cliente
        cursor.execute(
            '''SELECT cliente, COUNT(*) as cantidad, SUM(monto) as total_monto
               FROM creditos
               GROUP BY cliente
               ORDER BY total_monto DESC'''
        )
        creditos_por_cliente = [dict(row) for row in cursor.fetchall()]
        
        stats['creditos_por_cliente'] = creditos_por_cliente
        return stats

# Manejadores de eventos de Flask
@app.teardown_appcontext
def close_db(error):
    """Cierra la conexión a la base de datos al final de cada request."""
    DatabaseManager.close_db(error)

def init_database():
    """Inicializa la base de datos antes del primer request."""
    DatabaseManager.init_db()

# Inicializar la base de datos al importar el módulo
with app.app_context():
    init_database()

# Manejadores de errores
@app.errorhandler(400)
def bad_request(error):
    """Maneja errores 400 Bad Request."""
    return jsonify({
        'error': 'Solicitud inválida',
        'message': str(error.description)
    }), 400

@app.errorhandler(404)
def not_found(error):
    """Maneja errores 404 Not Found."""
    return jsonify({
        'error': 'Recurso no encontrado',
        'message': 'El recurso solicitado no existe'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """Maneja errores 500 Internal Server Error."""
    logger.error(f"Error interno del servidor: {error}")
    return jsonify({
        'error': 'Error interno del servidor',
        'message': 'Ha ocurrido un error inesperado'
    }), 500

# Rutas de la aplicación
@app.route('/')
def index():
    """Página principal de la aplicación."""
    return render_template('index.html')

@app.route('/api/health')
def health_check():
    """Endpoint de verificación de salud del servicio."""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })

@app.route('/api/creditos', methods=['GET'])
def obtener_creditos():
    """Obtiene todos los créditos.
    
    Returns:
        JSON con la lista de créditos
    """
    try:
        creditos = CreditoService.obtener_creditos()
        return jsonify(creditos)
    except Exception as e:
        logger.error(f"Error al obtener créditos: {e}")
        return jsonify({'error': 'Error al obtener créditos'}), 500

@app.route('/api/creditos', methods=['POST'])
def crear_credito():
    """Crea un nuevo crédito.
    
    Returns:
        JSON con el crédito creado
    """
    try:
        data = request.get_json()
        if not data:
            raise BadRequest("No se proporcionaron datos")
        
        # Validar datos
        es_valido, errores = CreditoValidator.validate_credito_data(data)
        if not es_valido:
            return jsonify({
                'error': 'Datos inválidos',
                'errores': errores
            }), 400
        
        # Crear crédito
        credito = CreditoService.crear_credito(data)
        return jsonify({
            'message': 'Crédito creado exitosamente',
            'credito': credito
        }), 201
        
    except BadRequest as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        logger.error(f"Error al crear crédito: {e}")
        return jsonify({'error': 'Error al crear crédito'}), 500

@app.route('/api/creditos/<int:credito_id>', methods=['GET'])
def obtener_credito(credito_id):
    """Obtiene un crédito específico.
    
    Args:
        credito_id: ID del crédito
        
    Returns:
        JSON con el crédito
    """
    try:
        credito = CreditoService.obtener_credito(credito_id)
        if not credito:
            raise NotFound("Crédito no encontrado")
        
        return jsonify(credito)
    except NotFound as e:
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        logger.error(f"Error al obtener crédito {credito_id}: {e}")
        return jsonify({'error': 'Error al obtener crédito'}), 500

@app.route('/api/creditos/<int:credito_id>', methods=['PUT'])
def actualizar_credito(credito_id):
    """Actualiza un crédito existente.
    
    Args:
        credito_id: ID del crédito
        
    Returns:
        JSON con el crédito actualizado
    """
    try:
        data = request.get_json()
        if not data:
            raise BadRequest("No se proporcionaron datos")
        
        # Validar datos
        es_valido, errores = CreditoValidator.validate_credito_data(data)
        if not es_valido:
            return jsonify({
                'error': 'Datos inválidos',
                'errores': errores
            }), 400
        
        # Actualizar crédito
        credito = CreditoService.actualizar_credito(credito_id, data)
        if not credito:
            raise NotFound("Crédito no encontrado")
        
        return jsonify({
            'message': 'Crédito actualizado exitosamente',
            'credito': credito
        })
        
    except BadRequest as e:
        return jsonify({'error': str(e)}), 400
    except NotFound as e:
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        logger.error(f"Error al actualizar crédito {credito_id}: {e}")
        return jsonify({'error': 'Error al actualizar crédito'}), 500

@app.route('/api/creditos/<int:credito_id>', methods=['DELETE'])
def eliminar_credito(credito_id):
    """Elimina un crédito.
    
    Args:
        credito_id: ID del crédito
        
    Returns:
        JSON con confirmación de eliminación
    """
    try:
        eliminado = CreditoService.eliminar_credito(credito_id)
        if not eliminado:
            raise NotFound("Crédito no encontrado")
        
        return jsonify({
            'message': 'Crédito eliminado exitosamente'
        })
        
    except NotFound as e:
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        logger.error(f"Error al eliminar crédito {credito_id}: {e}")
        return jsonify({'error': 'Error al eliminar crédito'}), 500

@app.route('/api/creditos/distribucion/cliente', methods=['GET'])
def get_distribucion_cliente():
    """
    Endpoint para obtener la distribución de créditos agrupados por cliente.
    
    Proporciona estadísticas detalladas sobre cuántos créditos y qué monto total
    ha recibido cada cliente, ordenados por monto total descendente.
    
    Returns:
        JSON: Lista de objetos con la siguiente estructura:
            - cliente (str): Nombre del cliente
            - cantidad (int): Número total de créditos del cliente
            - total_monto (float): Suma total de montos de créditos
            
    Example:
        GET /api/creditos/distribucion/cliente
        
        Response:
        [
            {
                "cliente": "Juan Pérez",
                "cantidad": 3,
                "total_monto": 45000.0
            },
            {
                "cliente": "María García",
                "cantidad": 2,
                "total_monto": 30000.0
            }
        ]
    """
    try:
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        # Consulta para agrupar créditos por cliente con totales
        cursor.execute('''
            SELECT cliente, COUNT(*) as cantidad, SUM(monto) as total_monto
            FROM creditos 
            GROUP BY cliente 
            ORDER BY total_monto DESC
        ''')
        
        resultados = cursor.fetchall()
        
        distribucion = []
        # Procesar resultados y formatear datos
        for row in resultados:
            distribucion.append({
                'cliente': row[0],
                'cantidad': row[1],
                'total_monto': float(row[2])
            })
        
        logger.info('Distribución por cliente obtenida exitosamente')
        return jsonify(distribucion)
    except Exception as e:
        logger.error(f'Error al obtener distribución por cliente: {e}')
        return jsonify({'error': 'Error al obtener distribución por cliente'}), 500

@app.route('/api/creditos/distribucion/rango', methods=['GET'])
def get_distribucion_rango():
    """
    Endpoint para obtener la distribución de créditos por rangos de montos.
    
    Agrupa los créditos en rangos dinámicos basados en los datos existentes,
    dividiendo el rango total de montos en 5 segmentos equitativos para
    facilitar el análisis de la distribución por tamaño de crédito.
    
    El algoritmo calcula automáticamente los rangos basándose en:
    - Monto mínimo y máximo de los créditos existentes
    - División en 5 rangos de tamaño igual
    - Solo incluye rangos que contengan al menos un crédito
    
    Returns:
        JSON: Lista de objetos con la siguiente estructura:
            - rango (str): Descripción del rango de montos (ej: "$10,000 - $50,000")
            - cantidad (int): Número de créditos en ese rango
            - inicio (float): Valor inicial del rango
            - fin (float): Valor final del rango
            
    Example:
        GET /api/creditos/distribucion/rango
        
        Response:
        [
            {
                "rango": "$10,000 - $50,000",
                "cantidad": 8,
                "inicio": 10000.0,
                "fin": 50000.0
            },
            {
                "rango": "$50,001 - $100,000",
                "cantidad": 5,
                "inicio": 50001.0,
                "fin": 100000.0
            }
        ]
    """
    try:
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        # Obtener todos los montos ordenados para calcular rangos dinámicos
        cursor.execute('SELECT monto FROM creditos ORDER BY monto')
        montos = [row[0] for row in cursor.fetchall()]
        
        if not montos:
            return jsonify([])
        
        # Definir rangos dinámicos basados en los datos
        min_monto = min(montos)
        max_monto = max(montos)
        rango_size = (max_monto - min_monto) / 5  # 5 rangos equitativos
        
        rangos = []
        for i in range(5):
            inicio = min_monto + (i * rango_size)
            fin = min_monto + ((i + 1) * rango_size)
            if i == 4:  # Último rango incluye el máximo
                fin = max_monto + 0.01
            
            # Contar créditos en este rango
            cantidad = len([m for m in montos if inicio <= m < fin])
            
            # Solo incluir rangos con al menos un crédito
            if cantidad > 0:
                rangos.append({
                    'rango': f'${inicio:,.0f} - ${fin-0.01:,.0f}',
                    'cantidad': cantidad,
                    'inicio': inicio,
                    'fin': fin
                })
        
        logger.info('Distribución por rango obtenida exitosamente')
        return jsonify(rangos)
    except Exception as e:
        logger.error(f'Error al obtener distribución por rango: {e}')
        return jsonify({'error': 'Error al obtener distribución por rango'}), 500

@app.route('/api/creditos/distribucion/tiempo', methods=['GET'])
def get_distribucion_tiempo():
    """Obtiene la distribución de créditos por período de tiempo.
    
    Endpoint para obtener la distribución de créditos agrupados por mes
    durante los últimos 12 meses. Útil para análisis de tendencias temporales.
    
    Returns:
        JSON: Lista de objetos con la siguiente estructura:
            - periodo (str): Nombre del mes y año en español (ej: "Enero 2024")
            - cantidad (int): Número de créditos otorgados en ese período
            - total_monto (float): Suma total de montos en ese período
            
    Example:
        GET /api/creditos/distribucion/tiempo
        
        Response:
        [
            {
                "periodo": "Enero 2024",
                "cantidad": 5,
                "total_monto": 150000.0
            },
            {
                "periodo": "Diciembre 2023",
                "cantidad": 3,
                "total_monto": 75000.0
            }
        ]
    """
    try:
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        # Obtener créditos de los últimos 12 meses
        cursor.execute('''
            SELECT 
                strftime('%Y-%m', fecha_otorgamiento) as mes,
                COUNT(*) as cantidad,
                SUM(monto) as total_monto
            FROM creditos 
            WHERE fecha_otorgamiento >= date('now', '-12 months')
            GROUP BY strftime('%Y-%m', fecha_otorgamiento)
            ORDER BY mes
        ''')
        
        resultados = cursor.fetchall()
        
        distribucion = []
        for row in resultados:
            # Convertir formato de fecha para mejor visualización
            fecha_obj = datetime.strptime(row[0], '%Y-%m')
            mes_nombre = fecha_obj.strftime('%B %Y')
            
            # Traducir nombres de meses al español
            meses_es = {
                'January': 'Enero', 'February': 'Febrero', 'March': 'Marzo',
                'April': 'Abril', 'May': 'Mayo', 'June': 'Junio',
                'July': 'Julio', 'August': 'Agosto', 'September': 'Septiembre',
                'October': 'Octubre', 'November': 'Noviembre', 'December': 'Diciembre'
            }
            
            for en, es in meses_es.items():
                mes_nombre = mes_nombre.replace(en, es)
            
            distribucion.append({
                'periodo': mes_nombre,
                'mes_codigo': row[0],
                'cantidad': row[1],
                'total_monto': float(row[2])
            })
        
        logger.info('Distribución por tiempo obtenida exitosamente')
        return jsonify(distribucion)
    except Exception as e:
        logger.error(f'Error al obtener distribución por tiempo: {e}')
        return jsonify({'error': 'Error al obtener distribución por tiempo'}), 500

@app.route('/api/estadisticas', methods=['GET'])
def obtener_estadisticas():
    """Obtiene estadísticas de los créditos.
    
    Returns:
        JSON con estadísticas
    """
    try:
        estadisticas = CreditoService.obtener_estadisticas()
        return jsonify(estadisticas)
    except Exception as e:
        logger.error(f"Error al obtener estadísticas: {e}")
        return jsonify({'error': 'Error al obtener estadísticas'}), 500

@app.route('/api/creditos/estadisticas/avanzadas')
def get_estadisticas_avanzadas():
    """
    Endpoint para obtener estadísticas avanzadas y métricas de rendimiento.
    
    Proporciona un análisis completo de los datos de créditos incluyendo:
    - Estadísticas descriptivas básicas
    - Análisis de tendencias temporales
    - Métricas de distribución
    - Indicadores de rendimiento
    
    Returns:
        JSON: Objeto con estadísticas completas del sistema
        
    Ejemplo de respuesta:
        {
            "resumen_general": {
                "total_creditos": 150,
                "monto_total": 5500000.0,
                "promedio_credito": 36666.67
            },
            "distribucion_estados": [...],
            "tendencia_mensual": [...],
            "metricas_rendimiento": {...}
        }
    """
    try:
        db = DatabaseManager.get_db()
        cursor = db.cursor()
        
        # Estadísticas generales
        cursor.execute('''
            SELECT 
                COUNT(*) as total_creditos,
                SUM(monto) as monto_total,
                AVG(monto) as promedio_credito,
                MIN(monto) as monto_minimo,
                MAX(monto) as monto_maximo,
                COUNT(DISTINCT cliente) as clientes_unicos
            FROM creditos
        ''')
        stats_generales = dict(cursor.fetchone())
        
        # Tendencia de los últimos 6 meses
        cursor.execute('''
            SELECT 
                strftime('%Y-%m', fecha_otorgamiento) as mes,
                COUNT(*) as creditos_mes,
                SUM(monto) as monto_mes
            FROM creditos 
            WHERE fecha_otorgamiento >= date('now', '-6 months')
            GROUP BY strftime('%Y-%m', fecha_otorgamiento)
            ORDER BY mes DESC
        ''')
        tendencia_mensual = [dict(row) for row in cursor.fetchall()]
        
        # Top 5 clientes por monto
        cursor.execute('''
            SELECT cliente, COUNT(*) as num_creditos, SUM(monto) as total_monto
            FROM creditos 
            GROUP BY cliente
            ORDER BY total_monto DESC
            LIMIT 5
        ''')
        top_clientes = [dict(row) for row in cursor.fetchall()]
        
        # Métricas de rendimiento
        cursor.execute('''
            SELECT 
                AVG(tasa_interes) as tasa_promedio,
                AVG(plazo) as plazo_promedio
            FROM creditos
        ''')
        metricas_rendimiento = dict(cursor.fetchone())
        
        # Formatear respuesta
        estadisticas = {
            'resumen_general': {
                'total_creditos': stats_generales['total_creditos'],
                'monto_total': float(stats_generales['monto_total'] or 0),
                'promedio_credito': float(stats_generales['promedio_credito'] or 0),
                'monto_minimo': float(stats_generales['monto_minimo'] or 0),
                'monto_maximo': float(stats_generales['monto_maximo'] or 0),
                'clientes_unicos': stats_generales['clientes_unicos']
            },
            'tendencia_mensual': [
                {
                    'mes': row['mes'],
                    'creditos': row['creditos_mes'],
                    'monto': float(row['monto_mes'])
                } for row in tendencia_mensual
            ],
            'top_clientes': [
                {
                    'cliente': row['cliente'],
                    'num_creditos': row['num_creditos'],
                    'total_monto': float(row['total_monto'])
                } for row in top_clientes
            ],
            'metricas_rendimiento': {
                'tasa_interes_promedio': float(metricas_rendimiento['tasa_promedio'] or 0),
                'plazo_promedio_meses': float(metricas_rendimiento['plazo_promedio'] or 0)
            }
        }
        
        logger.info('Estadísticas avanzadas obtenidas exitosamente')
        return jsonify(estadisticas)
        
    except Exception as e:
        logger.error(f"Error en get_estadisticas_avanzadas: {e}")
        return jsonify({'error': 'Error interno del servidor'}), 500

if __name__ == '__main__':
    # Configuración para desarrollo
    app.run(
        debug=True,
        host='0.0.0.0',
        port=5000,
        threaded=True
    )