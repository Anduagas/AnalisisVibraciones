# app.py

import pandas as pd
from flask import Flask, render_template, jsonify

app = Flask(__name__)


# Función para cargar y procesar los datos
def load_data(state):
    """Carga los datos del archivo CSV para el estado dado y lo mapea a las columnas B-G."""
    file_path = f'data/{state}.csv'
    try:
        # 1. Cargar el archivo, saltando las dos primeras filas.
        #    Pandas asignará nombres de columna automáticos (0, 1, 2, 3, etc.)
        df = pd.read_csv(file_path, header=None, skiprows=2)

        # 2. Renombrar las columnas relevantes según la estructura del CSV:
        #    Columna 0: Tiempo (A)
        #    Columna 1: Acc X (B)
        #    Columna 2: Acc Y (C)
        #    Columna 3: Acc Z (D)
        #    Columna 4: Gyr X (E)
        #    Columna 5: Gyr Y (F)
        #    Columna 6: Gyr Z (G)
        df.rename(columns={
            0: 'tiempo',
            1: 'acc_x',
            2: 'acc_y',
            3: 'acc_z',
            4: 'gyr_x',
            5: 'gyr_y',
            6: 'gyr_z'
        }, inplace=True)

        # 3. Prepara los datos para JavaScript (Chart.js)
        data = {
            'tiempo': df['tiempo'].tolist(),

            # Datos del Acelerómetro (Columnas B, C, D)
            'acelerometro': {
                'x': df['acc_x'].tolist(),
                'y': df['acc_y'].tolist(),
                'z': df['acc_z'].tolist(),
            },

            # Datos del Giroscopio (Columnas E, F, G)
            'giroscopio': {
                'x': df['gyr_x'].tolist(),
                'y': df['gyr_y'].tolist(),
                'z': df['gyr_z'].tolist(),
            }
        }
        return data

    except FileNotFoundError:
        print(f"Error: Archivo no encontrado en {file_path}")
        return {'error': 'Archivo de datos no encontrado.'}
    except Exception as e:
        print(f"Ocurrió un error al procesar el archivo: {e}")
        return {'error': f'Error de procesamiento: {e}'}


# Ruta principal para cargar la página
@app.route('/')
def index():
    # Renderiza la plantilla principal.
    return render_template('index.html', initial_state='Reposo')


# Endpoint para obtener los datos mediante una llamada AJAX/Fetch
@app.route('/data/<state>')
def get_data(state):
    if state not in ['Reposo', 'Normal', 'Falla']:
        return jsonify({'error': 'Estado no válido'}), 400

    data = load_data(state)
    return jsonify(data)


if __name__ == '__main__':
    app.run(debug=True)