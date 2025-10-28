// static/js/charts.js

// 1. Inicializar objetos Chart.js
const accChartCtx = document.getElementById('accelerometer-chart').getContext('2d');
const gyrChartCtx = document.getElementById('gyroscope-chart').getContext('2d');

let accChart = null;
let gyrChart = null;

// 2. Función para crear o actualizar una gráfica
function createOrUpdateChart(chartCanvas, chartInstance, title, labels, dataSets) {
    if (chartInstance) {
        // Actualizar datos si la gráfica ya existe
        chartInstance.data.labels = labels;
        chartInstance.data.datasets = dataSets;
        chartInstance.update();
    } else {
        // Crear nueva gráfica
        chartInstance = new Chart(chartCanvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: dataSets
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: title
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Tiempo (s)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: title.includes('Acelerómetro') ? 'Aceleración (mg)' : 'Velocidad Angular (rad/s)'
                        }
                    }
                }
            }
        });
    }
    return chartInstance;
}

// 3. Función para cargar datos y dibujar
async function loadAndDrawData(state) {
    // Llama al endpoint de Flask para obtener los datos del estado
    const response = await fetch(`/data/${state}`);
    const data = await response.json();

    if (data.error || !data.tiempo) {
        console.error("Error al cargar datos:", data.error);
        return;
    }

    const labels = data.tiempo;

    // --- Acelerómetro ---
    const accDatasets = [
        { label: 'Acc_X', data: data.acelerometro.x, borderColor: 'rgb(255, 99, 132)', tension: 0.1, pointRadius: 0 },
        { label: 'Acc_Y', data: data.acelerometro.y, borderColor: 'rgb(54, 162, 235)', tension: 0.1, pointRadius: 0 },
        { label: 'Acc_Z', data: data.acelerometro.z, borderColor: 'rgb(75, 192, 192)', tension: 0.1, pointRadius: 0 }
    ];
    accChart = createOrUpdateChart(accChartCtx, accChart, `Datos del Acelerómetro - ${state}`, labels, accDatasets);

    // --- Giroscopio ---
    const gyrDatasets = [
        { label: 'Gyr_X', data: data.giroscopio.x, borderColor: 'rgb(255, 159, 64)', tension: 0.1, pointRadius: 0 },
        { label: 'Gyr_Y', data: data.giroscopio.y, borderColor: 'rgb(153, 102, 255)', tension: 0.1, pointRadius: 0 },
        { label: 'Gyr_Z', data: data.giroscopio.z, borderColor: 'rgb(201, 203, 207)', tension: 0.1, pointRadius: 0 }
    ];
    gyrChart = createOrUpdateChart(gyrChartCtx, gyrChart, `Datos del Giroscopio - ${state}`, labels, gyrDatasets);
}

// 4. Listener para el Dropdown
document.addEventListener('DOMContentLoaded', () => {
    const selector = document.getElementById('state-selector');

    // Cargar los datos iniciales (Reposo)
    loadAndDrawData(selector.value);

    // Manejar el cambio de selección
    selector.addEventListener('change', (event) => {
        loadAndDrawData(event.target.value);
    });
});