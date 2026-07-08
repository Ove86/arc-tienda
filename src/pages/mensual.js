import PdfIcon from "../icons/pdf";
import PrintIcon from "../icons/print";
import { supabase } from "../lib/supabaseClient";
import { useEffect, useState, useMemo } from "react";

function getYearRange(year = new Date().getFullYear()) {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  return { start: start.toISOString(), end: end.toISOString() };
}

const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

export default function Mensual() {
  const currentYear = new Date().getFullYear();
  const [year] = useState(currentYear);
  const [ventasYear, setVentasYear] = useState([]);
  const [gastosYear, setGastosYear] = useState([]);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // 0-11
  const [ventas, setVentas] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all datos del año y luego filtramos por mes localmente (evita múltiples llamadas)
    const fetchYear = async () => {
      setLoading(true);
      const { start, end } = getYearRange(year);

      const { data: ventasData, error: ventasError } = await supabase
        .from('VENTAS_REALIZADAS')
        .select('nombre_producto, cantidad, importe, fecha')
        .gte('fecha', start)
        .lte('fecha', end)
        .order('fecha', { ascending: true });

      const { data: gastosData, error: gastosError } = await supabase
        .from('GASTOS_REALIZADOS')
        .select('nombre_gasto, importe, fecha')
        .gte('fecha', start)
        .lte('fecha', end)
        .order('fecha', { ascending: true });

      setVentasYear(ventasError || !ventasData ? [] : ventasData);
      setGastosYear(gastosError || !gastosData ? [] : gastosData);
      setLoading(false);
    };

    fetchYear();
  }, [year]);

  // Filtrar ventas y gastos por mes seleccionado
  useEffect(() => {
    const ventasMes = ventasYear.filter(v => {
      const d = new Date(v.fecha);
      return d.getMonth() === selectedMonth;
    });
    const gastosMes = gastosYear.filter(g => {
      const d = new Date(g.fecha);
      return d.getMonth() === selectedMonth;
    });

    setVentas(ventasMes);
    setGastos(gastosMes);
  }, [ventasYear, gastosYear, selectedMonth]);

  // Aggregates por mes para la vista de 12 meses
  const mensualAggregates = useMemo(() => {
    const ventasByMonth = Array(12).fill(0);
    const gastosByMonth = Array(12).fill(0);
    const cantidadByMonth = Array(12).fill(0);

    ventasYear.forEach(v => {
      const d = new Date(v.fecha);
      if (!isNaN(d)) {
        const m = d.getMonth();
        ventasByMonth[m] += Number(v.importe) || 0;
        cantidadByMonth[m] += Number(v.cantidad) || 0;
      }
    });

    gastosYear.forEach(g => {
      const d = new Date(g.fecha);
      if (!isNaN(d)) {
        const m = d.getMonth();
        gastosByMonth[m] += Number(g.importe) || 0;
      }
    });

    return { ventasByMonth, gastosByMonth, cantidadByMonth };
  }, [ventasYear, gastosYear]);

  const totalVentasMes = useMemo(() => ventas.reduce((s, v) => s + (Number(v.importe) || 0), 0), [ventas]);
  const totalGastosMes = useMemo(() => gastos.reduce((s, g) => s + (Number(g.importe) || 0), 0), [gastos]);

  // Agrupar ventas por producto para el mes seleccionado
  const ventasAgrupadas = useMemo(() => {
    const map = {};
    ventas.forEach(v => {
      const key = v.nombre_producto;
      if (!map[key]) map[key] = { producto: key, cantidad: 0, total: 0 };
      map[key].cantidad += Number(v.cantidad) || 0;
      map[key].total += Number(v.importe) || 0;
    });
    return Object.values(map);
  }, [ventas]);

  const currencyFormatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

  const handlePrint = () => {
    // Similar a la implementación de Anual pero para el mes seleccionado
    const monthName = MONTHS[selectedMonth];
    const printContent = `
      <div style="padding:20px;font-family:Arial,sans-serif;">
        <h2 style="color:#ef4444;text-align:center;">Resumen ${monthName} ${year}</h2>
        <p style="text-align:center;">Total Ventas: ${totalVentasMes.toFixed(2)} € &nbsp; | &nbsp; Total Gastos: ${totalGastosMes.toFixed(2)} €</p>
        <h3 style="color:#ef4444;margin-top:20px;">Ventas</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
          <thead><tr style="background:#f3f4f6;text-transform:uppercase;"><th style="padding:8px;border:1px solid #ddd;text-align:left">Producto</th><th style="padding:8px;border:1px solid #ddd;text-align:right">Cantidad</th><th style="padding:8px;border:1px solid #ddd;text-align:right">Importe</th></tr></thead>
          <tbody>
            ${ventasAgrupadas.map(v => `<tr><td style="padding:8px;border:1px solid #ddd">${v.producto}</td><td style="padding:8px;border:1px solid #ddd;text-align:right">${v.cantidad}</td><td style="padding:8px;border:1px solid #ddd;text-align:right">${v.total.toFixed(2)} €</td></tr>`).join('')}
          </tbody>
        </table>

        <h3 style="color:#ef4444;">Gastos</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
          <thead><tr style="background:#f3f4f6;text-transform:uppercase;"><th style="padding:8px;border:1px solid #ddd;text-align:left">Gasto</th><th style="padding:8px;border:1px solid #ddd;text-align:right">Importe</th></tr></thead>
          <tbody>
            ${gastos.map(g => `<tr><td style="padding:8px;border:1px solid #ddd">${g.nombre_gasto}</td><td style="padding:8px;border:1px solid #ddd;text-align:right">${Number(g.importe).toFixed(2)} €</td></tr>`).join('')}
          </tbody>
        </table>

        <div style="text-align:center;margin-top:20px"><strong>Diferencia:</strong> <span style="color:${totalVentasMes - totalGastosMes < 0 ? '#ef4444' : '#10b981'}">${(totalVentasMes - totalGastosMes).toFixed(2)} €</span></div>
      </div>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.open();
    printWindow.document.write(`<html><head><title>Resumen ${monthName} ${year}</title></head><body>${printContent}<script>window.onload = function(){setTimeout(()=>{window.print();window.close();},100);}</script></body></html>`);
    printWindow.document.close();
  };

  // UI
  return (
    <div className="max-w-screen-xl mx-auto px-4 py-6">
      <h1 className="text-2xl md:text-3xl font-bold text-red-500 mb-4">Resumen Mensual - {year}</h1>

      {/* Barra de meses */}
      <div className="mb-6">
        <div className="flex gap-3 overflow-x-auto no-scrollbar py-2">
          {MONTHS.map((m, i) => {
            const venta = mensualAggregates.ventasByMonth[i] || 0;
            const gasto = mensualAggregates.gastosByMonth[i] || 0;
            const cantidad = mensualAggregates.cantidadByMonth[i] || 0;
            const isSelected = i === selectedMonth;
            return (
              <button key={m} onClick={() => setSelectedMonth(i)} className={`min-w-[110px] md:min-w-[140px] p-3 rounded-lg shadow-sm border ${isSelected ? 'bg-red-500 text-white border-red-500' : 'bg-white'} flex flex-col items-start`}>
                <div className="font-semibold">{m}</div>
                <div className="text-xs">Ventas: {currencyFormatter.format(venta)}</div>
                <div className="text-xs">Gastos: {currencyFormatter.format(gasto)}</div>
                <div className="text-xs">Dif.: {currencyFormatter.format(venta - gasto)}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenido principal: listas y resumen */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ventas detalle */}
        <div className="lg:col-span-2">
          <div className="p-4 md:p-6 border rounded-lg shadow-sm mb-6 overflow-x-auto">
            <h2 className="text-lg md:text-xl font-semibold mb-4 text-red-500">Todas las ventas - {MONTHS[selectedMonth]}</h2>
            {loading ? <p>Cargando...</p> : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm md:text-base border-collapse">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">Fecha</th>
                      <th className="px-3 py-2 text-left">Producto</th>
                      <th className="px-3 py-2 text-right">Cantidad</th>
                      <th className="px-3 py-2 text-right">Importe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ventas.map((v,i) => (
                      <tr key={i} className="border-b">
                        <td className="px-3 py-2">{new Date(v.fecha).toLocaleDateString('es-ES')}</td>
                        <td className="px-3 py-2">{v.nombre_producto}</td>
                        <td className="px-3 py-2 text-right">{v.cantidad || '-'}</td>
                        <td className="px-3 py-2 text-right">{currencyFormatter.format(Number(v.importe) || 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Ventas agrupadas por producto */}
            <div className="mt-4">
              <h3 className="font-semibold">Resumen por producto</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm md:text-base border-collapse mt-2">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">Producto</th>
                      <th className="px-3 py-2 text-right">Cantidad</th>
                      <th className="px-3 py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ventasAgrupadas.map((p, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="px-3 py-2">{p.producto}</td>
                        <td className="px-3 py-2 text-right">{p.cantidad}</td>
                        <td className="px-3 py-2 text-right">{currencyFormatter.format(p.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Gastos detalle (para escritorio aparece como sección separada y en móvil abajo)*/}
          <div className="p-4 md:p-6 border rounded-lg shadow-sm mb-6 overflow-x-auto">
            <h2 className="text-lg md:text-xl font-semibold mb-4 text-red-500">Gastos - {MONTHS[selectedMonth]}</h2>
            {loading ? <p>Cargando...</p> : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm md:text-base border-collapse">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">Fecha</th>
                      <th className="px-3 py-2 text-left">Gasto</th>
                      <th className="px-3 py-2 text-right">Importe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gastos.map((g,i) => (
                      <tr key={i} className="border-b">
                        <td className="px-3 py-2">{new Date(g.fecha).toLocaleDateString('es-ES')}</td>
                        <td className="px-3 py-2">{g.nombre_gasto}</td>
                        <td className="px-3 py-2 text-right">{currencyFormatter.format(Number(g.importe) || 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Resumen lateral */}
        <div className="p-4 md:p-6 border rounded-lg shadow-sm h-fit">
          <h2 className="text-lg font-semibold mb-4 text-red-500">Resumen {MONTHS[selectedMonth]}</h2>
          <p className="text-sm text-gray-600">Periodo: {new Date(year, selectedMonth, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</p>
          <div className="mt-4">
            <p><strong>Total Ventas:</strong> {currencyFormatter.format(totalVentasMes)}</p>
            <p><strong>Total Gastos:</strong> {currencyFormatter.format(totalGastosMes)}</p>
            <p className="font-semibold mt-2">Diferencia: <span className={totalVentasMes - totalGastosMes < 0 ? 'text-red-500' : 'text-green-500'}>{currencyFormatter.format(totalVentasMes - totalGastosMes)}</span></p>
          </div>

          <div className="mt-6 flex gap-3">
            <button onClick={handlePrint} className="bg-red-500 text-white p-3 rounded-full hover:bg-red-700 transition-colors">
              <PrintIcon className="size-8 fill-transparent stroke-2 stroke-white cursor-pointer"/>
            </button>
            <button className="bg-red-500 text-white p-3 rounded-full hover:bg-red-700 transition-colors">
              <PdfIcon className="size-8 fill-white cursor-pointer"/>
            </button>
          </div>

          {/* Totales rápidos por mes (mini lista) */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold mb-2">Totales por mes</h3>
            <div className="grid grid-cols-2 gap-2">
              {MONTHS.map((m,i) => (
                <div key={m} className="text-xs text-gray-700">
                  <div className="font-bold">{m}</div>
                  <div className="text-xs">V: {currencyFormatter.format(mensualAggregates.ventasByMonth[i] || 0)}</div>
                  <div className="text-xs">G: {currencyFormatter.format(mensualAggregates.gastosByMonth[i] || 0)}</div>
                  <div className="text-xs font-semibold text-red-500">Dif: {currencyFormatter.format(mensualAggregates.ventasByMonth[i]-mensualAggregates.gastosByMonth[i] || 0)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Mensual.requireAuth = true;