import { Chart } from 'chart.js/auto';
import { useEffect, useRef } from 'react';

export default function GraficoGastosMensuales({ gastos, selectedYear }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Función para agrupar ventas por mes
  const agruparVentasPorMes = (gastos, year) => {
    const meses = Array(12).fill(0);
    
    gastos.forEach(gasto => {
      const fecha = new Date(gasto.fecha);
      if (fecha.getFullYear() === year) {
        const mes = fecha.getMonth();
        meses[mes] += gasto.coste || 0;
      }
    });
    
    return meses;
  };

  useEffect(() => {
    if (gastos.length > 0 && chartRef.current) {
      const gastosPorMes = agruparVentasPorMes(gastos, selectedYear);
      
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
            legend: {
              position: 'top',
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  return `Gastos: ${context.parsed.y.toFixed(2)} €`;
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
  }, [gastos, selectedYear]);

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow-lg border border-gray-200">
      <h2 className="text-xl font-semibold mb-6 text-red-500 text-center">
        Gastos mensuales {selectedYear}
      </h2>
      <canvas ref={chartRef}></canvas>
    </div>
  );
}