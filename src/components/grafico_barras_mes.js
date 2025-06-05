import { Chart } from 'chart.js/auto';
import { useEffect, useRef } from 'react';

export default function GraficoVentasMensuales({ ventas, selectedYear }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Función para agrupar ventas por mes
  const agruparVentasPorMes = (ventas, year) => {
    const meses = Array(12).fill(0);
    
    ventas.forEach(venta => {
      const fecha = new Date(venta.fecha);
      if (fecha.getFullYear() === year) {
        const mes = fecha.getMonth();
        meses[mes] += venta.precio || 0;
      }
    });
    
    return meses;
  };

  useEffect(() => {
    if (ventas.length > 0 && chartRef.current) {
      const ventasPorMes = agruparVentasPorMes(ventas, selectedYear);
      
      // Destruir el gráfico anterior si existe
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
      
      const ctx = chartRef.current.getContext('2d');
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
            legend: {
              position: 'top',
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  return `Ventas: ${context.parsed.y.toFixed(2)} €`;
                }
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return `${value} €`;
                }
              }
            }
          }
        }
      });
    }

    // Limpieza al desmontar el componente
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [ventas, selectedYear]);

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow-lg border border-gray-200">
      <h2 className="text-xl font-semibold mb-6 text-red-500 text-center">
        Ventas mensuales {selectedYear}
      </h2>
      <canvas ref={chartRef}></canvas>
    </div>
  );
}