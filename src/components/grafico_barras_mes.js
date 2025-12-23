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
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640; // breakpoint md ~ 640px
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024; // breakpoint lg ~ 1024px
    const legendFontSize = isMobile ? 10 : (isDesktop ? 14 : 12);
    const ticksFontSize = isMobile ? 10 : (isDesktop ? 13 : 12);

    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');

      if (chartInstance.current) {
        chartInstance.current.data.datasets[0].data = ventasPorMes;
        chartInstance.current.options.maintainAspectRatio = isDesktop ? true : false;
        chartInstance.current.options.aspectRatio = isDesktop ? 2.2 : undefined;
        chartInstance.current.options.plugins.tooltip.callbacks.label = function(context) {
          return `Ventas: ${currencyFormatter.format(context.parsed.y || 0)}`;
        };
        // Ajustes de fuentes según tamaño de pantalla
        if (chartInstance.current.options.plugins && chartInstance.current.options.plugins.legend && chartInstance.current.options.plugins.legend.labels) {
          chartInstance.current.options.plugins.legend.labels.font = { size: legendFontSize };
        }
        if (chartInstance.current.options.scales && chartInstance.current.options.scales.x && chartInstance.current.options.scales.x.ticks) {
          chartInstance.current.options.scales.x.ticks.font = { size: ticksFontSize };
        }
        chartInstance.current.options.scales.y.ticks.callback = function(value) {
          return currencyFormatter.format(value);
        };
        chartInstance.current.options.scales.y.ticks.font = { size: ticksFontSize };
        // Ajustar apariencia de barras en desktop
        const ds = chartInstance.current.data.datasets[0];
        ds.borderRadius = isDesktop ? 6 : 4;
        ds.maxBarThickness = isDesktop ? 40 : 30;
        ds.barPercentage = isDesktop ? 0.7 : 0.9;
        ds.categoryPercentage = isDesktop ? 0.8 : 0.9;
        chartInstance.current.update();
      } else {  
        chartInstance.current = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
            datasets: [{
              label: `Ventas mensuales ${selectedYear}`,
              data: ventasPorMes,
              backgroundColor: 'rgba(34, 197, 94, 0.85)',
              borderColor: 'rgba(2, 149, 56, 1)',
              borderWidth: 1,
              borderRadius: isDesktop ? 6 : 4,
              maxBarThickness: isDesktop ? 40 : 30,
              barPercentage: isDesktop ? 0.7 : 0.9,
              categoryPercentage: isDesktop ? 0.8 : 0.9
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: isDesktop ? true : false,
            aspectRatio: isDesktop ? 2.2 : undefined,
            plugins: {
              legend: { position: 'top', labels: { font: { size: legendFontSize } } },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return `Ventas: ${currencyFormatter.format(context.parsed.y || 0)}`;
                  }
                }
              }
            },
            scales: {
              x: { ticks: { font: { size: ticksFontSize } } },
              y: {
                beginAtZero: true,
                grid: { color: 'rgba(0,0,0,0.06)' },
                ticks: { callback: function(value) { return currencyFormatter.format(value); }, font: { size: ticksFontSize } }
              }
            }
          }
        });
      }
    }

    // Ajustar fuentes y apariencia al redimensionar en móviles/desktop
    let handleResize;
    if (typeof window !== 'undefined') {
      handleResize = () => {
        if (chartInstance.current) {
          const mobile = window.innerWidth < 640;
          const desktop = window.innerWidth >= 1024;
          const legendSize = mobile ? 10 : (desktop ? 14 : 12);
          const ticksSize = mobile ? 10 : (desktop ? 13 : 12);

          if (chartInstance.current.options.plugins && chartInstance.current.options.plugins.legend && chartInstance.current.options.plugins.legend.labels) {
            chartInstance.current.options.plugins.legend.labels.font.size = legendSize;
          }
          if (chartInstance.current.options.scales && chartInstance.current.options.scales.x && chartInstance.current.options.scales.x.ticks) {
            chartInstance.current.options.scales.x.ticks.font.size = ticksSize;
          }
          if (chartInstance.current.options.scales && chartInstance.current.options.scales.y && chartInstance.current.options.scales.y.ticks) {
            chartInstance.current.options.scales.y.ticks.font.size = ticksSize;
          }
          // ajustar aspectRatio y barThickness según desktop
          chartInstance.current.options.maintainAspectRatio = desktop ? true : false;
          chartInstance.current.options.aspectRatio = desktop ? 2.2 : undefined;

          const ds = chartInstance.current.data.datasets[0];
          ds.borderRadius = desktop ? 6 : 4;
          ds.maxBarThickness = desktop ? 40 : 30;
          ds.barPercentage = desktop ? 0.7 : 0.9;
          ds.categoryPercentage = desktop ? 0.8 : 0.9;

          chartInstance.current.update();
          chartInstance.current.resize();
        }
      };
      window.addEventListener('resize', handleResize);
    }

    // Limpieza al desmontar el componente
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
      if (typeof window !== 'undefined' && handleResize) {
        window.removeEventListener('resize', handleResize);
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
      <div className="w-full h-56 md:h-64">
        <canvas ref={chartRef} role="img" aria-label={`Gráfico de ventas ${selectedYear}`} style={{ width: '100%', height: '100%' }}></canvas>
      </div>
      {!hasVentas && <p className="text-sm text-center text-gray-500 mt-2">No hay ventas registradas para {selectedYear}.</p> }
    </div>
  );
}