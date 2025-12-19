import { Chart } from 'chart.js/auto';
import { useEffect, useRef } from 'react';

export default function GraficoGastosMensuales({ gastos = [], selectedYear }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Función para agrupar gastos por mes (valida fecha y parsea importe)
  const agruparGastosPorMes = (gastosList, year) => {
    const meses = Array(12).fill(0);
    
    gastosList.forEach(gasto => {
      const fecha = new Date(gasto.fecha);
      if (isNaN(fecha)) return; // ignorar fechas inválidas
      if (fecha.getFullYear() === year) {
        const mes = fecha.getMonth();
        const importe = Number(gasto.importe) || 0;
        meses[mes] += importe;
      }
    });
    
    return meses;
  };

  useEffect(() => {
    // Calculamos siempre los datos de gastos (manejo más estable cuando array vacío)
    const gastosPorMes = agruparGastosPorMes(gastos, selectedYear);
    const currencyFormatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');

      if (chartInstance.current) {
        chartInstance.current.data.datasets[0].data = gastosPorMes;
        chartInstance.current.options.plugins.tooltip.callbacks.label = function(context) {
          return `Gastos: ${currencyFormatter.format(context.parsed.y || 0)}`;
        };
        chartInstance.current.options.scales.y.ticks.callback = function(value) {
          return currencyFormatter.format(value);
        };
        chartInstance.current.update();
      } else {
        chartInstance.current = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
            datasets: [{
              label: `Gastos mensuales ${selectedYear}`,
              data: gastosPorMes,
              backgroundColor: 'rgba(255, 0, 0, 0.7)',
              borderColor: 'rgba(161, 0, 0, 1)',
              borderWidth: 1
            }]
          },
          options: {
            responsive: true,
            plugins: {
              legend: { position: 'top' },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return `Gastos: ${currencyFormatter.format(context.parsed.y || 0)}`;
                  }
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: { callback: function(value) { return currencyFormatter.format(value); } }
              }
            }
          }
        });
      }
    }

    // Limpieza al desmontar el componente
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [gastos, selectedYear]);

  const gastosPorMesPreview = agruparGastosPorMes(gastos, selectedYear);
  const hasGastos = gastosPorMesPreview.some(v => v > 0);

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow-lg border border-gray-200">
      <h2 className="text-xl font-semibold mb-6 text-red-500 text-center">
        Gastos mensuales {selectedYear}
      </h2>
      <canvas ref={chartRef} role="img" aria-label={`Gráfico de gastos ${selectedYear}`} style={{ minHeight: '240px' }}></canvas>
      {!hasGastos && <p className="text-sm text-center text-gray-500 mt-2">No hay gastos registrados para {selectedYear}.</p>}
    </div>
  );
}