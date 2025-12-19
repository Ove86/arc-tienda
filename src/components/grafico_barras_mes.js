import { Chart } from 'chart.js/auto';
import { useEffect, useRef } from 'react';

export default function GraficoVentasMensuales({ ventas = [], selectedYear }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Función para agrupar ventas por mes (valida fecha y parsea importe)
  const agruparVentasPorMes = (ventasList, year) => {
    const meses = Array(12).fill(0);

    ventasList.forEach(venta => {
      const fecha = new Date(venta.fecha);
      if (isNaN(fecha)) return; // ignorar fechas inválidas
      if (fecha.getFullYear() === year) {
        const mes = fecha.getMonth();
        const importe = Number(venta.importe) || 0;
        meses[mes] += importe;
      }
    });

    return meses;
  };

  useEffect(() => {
    // Calculamos los datos siempre (manejo más estable cuando array vacío)
    const ventasPorMes = agruparVentasPorMes(ventas, selectedYear);
    const currencyFormatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');

      if (chartInstance.current) {
        chartInstance.current.data.datasets[0].data = ventasPorMes;
        chartInstance.current.options.plugins.tooltip.callbacks.label = function(context) {
          return `Ventas: ${currencyFormatter.format(context.parsed.y || 0)}`;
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
              label: `Ventas mensuales ${selectedYear}`,
              data: ventasPorMes,
              backgroundColor: 'rgba(34, 197, 94, 0.7)',
              borderColor: 'rgba(2, 149, 56, 1)',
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
                    return `Ventas: ${currencyFormatter.format(context.parsed.y || 0)}`;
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
  }, [ventas, selectedYear]);
  const ventasPorMesPreview = agruparVentasPorMes(ventas, selectedYear);
  const hasVentas = ventasPorMesPreview.some(v => v > 0);

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow-lg border border-gray-200">
      <h2 className="text-xl font-semibold mb-6 text-red-500 text-center">
        Ventas mensuales {selectedYear}
      </h2>
      <canvas ref={chartRef} role="img" aria-label={`Gráfico de ventas ${selectedYear}`} style={{ minHeight: '240px' }}></canvas>
      {!hasVentas && <p className="text-sm text-center text-gray-500 mt-2">No hay ventas registradas para {selectedYear}.</p>}
    </div>
  );
}