import Layout from "../components/Layout";
import { useEffect, useState, useMemo } from "react";
import { supabase } from "../lib/supabaseClient";
import PrintIcon from "../icons/print";
import PdfIcon from "../icons/pdf";
import GraficoVentasMensuales from "../components/grafico_barras_mes";
import GraficoGastosMensuales from "../components/grafico_gastos_mes";

function AnoActual(date = new Date()) {
  const ano = date.getFullYear();
  const start = new Date(ano, 0, 1); // 1 de enero del año actual
  const end = new Date(ano, 11, 31); // 31 de diciembre del año actual
  return {
    start: start.toISOString(),
    end: end.toISOString(),
    year: ano
  };
}

// Función para agrupar y sumar ventas por producto
function agruparVentas(ventas) {
  const ventasAgrupadas = {};

  ventas.forEach(venta => {
    if (!ventasAgrupadas[venta.nombre_producto]) {
      ventasAgrupadas[venta.nombre_producto] = {
        producto: venta.nombre_producto,
        cantidad: 0,
        total: 0
      };
    }
    ventasAgrupadas[venta.nombre_producto].cantidad += venta.cantidad || 0;
    ventasAgrupadas[venta.nombre_producto].total += venta.importe || 0;
  });

  return Object.values(ventasAgrupadas);
}

// Función para agrupar y sumar gastos por concepto
function agruparGastos(gastos) {
  const gastosAgrupados = {};

  gastos.forEach(g => {
    if (!gastosAgrupados[g.nombre_gasto]) {
      gastosAgrupados[g.nombre_gasto] = {
        gasto: g.nombre_gasto,
        total: 0
      };
    }
    gastosAgrupados[g.nombre_gasto].total += g.importe || 0;
  });

  return Object.values(gastosAgrupados);
}

export default function Anual() {
  const [loading, setLoading] = useState(true);
  const [ventas, setVentas] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [ventasAgrupadas, setVentasAgrupadas] = useState([]);
  const [gastosAgrupados, setGastosAgrupados] = useState([]);
  // Estados para selección en detalle
  const [selectedProducto, setSelectedProducto] = useState("");
  const [selectedGastoName, setSelectedGastoName] = useState("");

  const currencyFormatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { start, end } = AnoActual(new Date(selectedYear, 0, 1));

      // Fetch ventas_realizadas
      const { data: ventasData, error: ventasError } = await supabase
        .from("VENTAS_REALIZADAS")
        .select("nombre_producto, cantidad, importe, fecha")
        .gte("fecha", start)
        .lte("fecha", end)
        .order("fecha", { ascending: true });

      // Fetch gastos_realizados
      const { data: gastosData, error: gastosError } = await supabase
        .from("GASTOS_REALIZADOS")
        .select("nombre_gasto, importe, fecha")
        .gte("fecha", start)
        .lte("fecha", end)
        .order("fecha", { ascending: true });

      if (!ventasError && ventasData) {
        setVentas(ventasData);
        setVentasAgrupadas(agruparVentas(ventasData));
      }
      if (!gastosError && gastosData) {
        setGastos(gastosData);
        setGastosAgrupados(agruparGastos(gastosData));
      }
      setLoading(false);
    };

    fetchData();
  }, [selectedYear]);

  // Limpiar selecciones cuando cambia el año para evitar mostrar datos obsoletos
  useEffect(() => {
    setSelectedProducto("");
    setSelectedGastoName("");
  }, [selectedYear]);

  // Sumar precios y gastos (memoizado)
  const totalVentas = useMemo(() => ventas.reduce((sum, v) => sum + (Number(v.importe) || 0), 0), [ventas]);
  const totalGastos = useMemo(() => gastos.reduce((sum, g) => sum + (Number(g.importe) || 0), 0), [gastos]);

  // Opciones y detalles filtrados por selección
  const productosOptions = useMemo(() => ventasAgrupadas.map(v => v.producto), [ventasAgrupadas]);
  const ventasPorProducto = useMemo(() => selectedProducto ? ventas.filter(v => v.nombre_producto === selectedProducto) : [], [ventas, selectedProducto]);
  const totalPorProducto = useMemo(() => ventasPorProducto.reduce((s, v) => s + (Number(v.importe) || 0), 0), [ventasPorProducto]);
  const cantidadPorProducto = useMemo(() => ventasPorProducto.reduce((s, v) => s + (Number(v.cantidad) || 0), 0), [ventasPorProducto]);

  const gastosOptions = useMemo(() => gastosAgrupados.map(g => g.gasto), [gastosAgrupados]);
  const gastosFiltrados = useMemo(() => selectedGastoName ? gastos.filter(g => g.nombre_gasto === selectedGastoName) : [], [gastos, selectedGastoName]);
  const totalGastoSeleccionado = useMemo(() => gastosFiltrados.reduce((s, g) => s + (Number(g.importe) || 0), 0), [gastosFiltrados]);

  // Obtener los últimos 5 años
  const currentYear = new Date().getFullYear();
  const lastFiveYears = Array.from({ length: 5 }, (_, i) => currentYear - i);

  if (loading) return (
    <Layout title="Resumen Anual">
      <div>Cargando...</div>
    </Layout>
  );

  // Función para imprimir el año seleccionado
  const handlePrint = () => {
    // Crear un contenido HTML con solo las tablas
    const printContent = `
    <div style="padding: 20px; font-family: Arial, sans-serif;">
      <h2 style="color: #ef4444; text-align: center;">Resumen Anual ${selectedYear}</h2>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
        <div style="flex: 1; margin-right: 20px;">
          <h3 style="color: #ef4444;">Ventas</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f3f4f6; text-transform: uppercase;">
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Producto</th>
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Cantidad</th>
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Importe Total</th>
              </tr>
            </thead>
            <tbody>
              ${ventasAgrupadas.map(venta => `
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 8px; border: 1px solid #ddd;">${venta.producto}</td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${venta.cantidad}</td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${venta.total.toFixed(2)} €</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div style="flex: 1;">
          <h3 style="color: #ef4444;">Gastos</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f3f4f6; text-transform: uppercase;">
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Gasto</th>
                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Importe Total</th>
              </tr>
            </thead>
            <tbody>
              ${gastosAgrupados.map(gasto => `
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 8px; border: 1px solid #ddd;">${gasto.gasto}</td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${gasto.total.toFixed(2)} €</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      
      <div style="margin-top: 30px; text-align: center;">
        <p><strong>Total Ventas:</strong> ${totalVentas.toFixed(2)} €</p>
        <p><strong>Total Gastos:</strong> ${totalGastos.toFixed(2)} €</p>
        <p><strong>Diferencia:</strong> 
          <span style="color: ${totalVentas - totalGastos < 0 ? '#ef4444' : '#10b981'};">
            ${(totalVentas - totalGastos).toFixed(2)} €
          </span>
        </p>
      </div>
    </div>
  `;

    // Crear una ventana de impresión
    const printWindow = window.open('', '_blank');
    printWindow.document.open();
    printWindow.document.write(`
    <html>
      <head>
        <title>Resumen Anual ${selectedYear}</title>
        <style>
          @media print {
            body { visibility: hidden; }
            .print-content { visibility: visible; position: absolute; left: 0; top: 0; }
          }
        </style>
      </head>
      <body>
        <div class="print-content">${printContent}</div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 100);
          }
        </script>
      </body>
    </html>
  `);
    printWindow.document.close();
  };

  return (
    <>
      {/* Selector de años */}
      <div className="flex flex-wrap justify-center gap-3 my-6 w-full max-w-md mx-auto px-4">
        {lastFiveYears.map(year => (
          <button
            key={year}
            onClick={() => setSelectedYear(year)}
            className={`px-4 py-2 max-md:text-xs rounded-md ${selectedYear === year ? 'bg-red-500 text-white' : 'bg-gray-200'}`}
          >
            {year}
          </button>
        ))}
      </div>

      <div className="flex justify-center max-w-screen-xl w-full mx-auto my-6 flex-col lg:flex-row gap-6 items-center lg:items-start px-4">
        <div className="p-4 md:p-6 border border-gray-500 rounded-lg shadow-lg w-full md:w-[500px] max-h-64 md:max-h-[400px] overflow-y-auto">
          <h2 className="text-lg md:text-xl font-semibold mb-6 text-red-500">Ventas {selectedYear}</h2>
          <div className="flex flex-col text-left">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-sm md:text-base">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-4 md:px-6 py-3">Producto</th>
                    <th className="px-4 md:px-6 py-3">Cantidad</th>
                    <th className="px-4 md:px-6 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {ventasAgrupadas.map((venta, index) => (
                    <tr key={index} className="bg-white last:border-none border-b">
                      <td className="px-4 md:px-6 py-2 font-medium text-gray-900 text-sm">{venta.producto}</td>
                      <td className="px-4 md:px-6 py-2 font-medium text-gray-900 text-sm text-center">{venta.cantidad}</td>
                      <td className="px-4 md:px-6 py-2 font-medium text-gray-900 text-sm text-right">{venta.total.toFixed(2)} €</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="p-4 md:p-6 border border-gray-500 rounded-lg shadow-lg w-full md:w-[500px] max-h-64 md:max-h-[400px] overflow-y-auto">
          <h2 className="text-lg md:text-xl font-semibold mb-6 text-red-500">Gastos {selectedYear}</h2>
          <div className="flex flex-col">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-sm md:text-base text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-4 md:px-6 py-3">Gasto</th>
                    <th className="px-4 md:px-6 py-3 text-right">Importe Total</th>
                  </tr>
                </thead>
                <tbody>
                  {gastosAgrupados.map((gasto, index) => (
                    <tr key={index} className="bg-white last:border-none border-b dark:bg-gray-800 dark:border-gray-700">
                      <td className="px-4 md:px-6 py-2 font-medium text-gray-900 dark:text-white text-sm">{gasto.gasto}</td>
                      <td className="px-4 md:px-6 py-2 font-medium text-gray-900 dark:text-white text-sm text-right">{gasto.total.toFixed(2)} €</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row max-w-xl justify-between items-center mt-10 mx-auto gap-4 px-4">
        <div className="mb-8 lg:0">
          <h2 className="max-md:text-center text-2xl font-bold text-red-500">Resumen Anual {selectedYear}</h2>
          <p className="max-md:text-center text-xs mb-6">
            Desde {new Date(AnoActual(new Date(selectedYear, 0, 1)).start).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })} <br /> hasta {new Date(AnoActual(new Date(selectedYear, 0, 1)).end).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <p className="max-md:text-center"><strong>Total Ventas: </strong> {totalVentas.toFixed(2)} €</p>
          <p className="max-md:text-center"><strong>Total Gastos:</strong> {totalGastos.toFixed(2)} €</p>
          <p className="max-md:text-center font-semibold">Diferencia:
            {totalVentas - totalGastos < 0 ? (
              <span className="text-red-500"> {(totalVentas - totalGastos).toFixed(2)} €</span>
            ) : (
              <span className="text-green-500"> {(totalVentas - totalGastos).toFixed(2)} €</span>
            )}
          </p>
        </div>
        <button className="bg-red-500 text-white p-3 md:p-4 rounded-full hover:bg-red-700 mb-6 md:mb-10 mt-4 transition-colors lg:ml-8" onClick={handlePrint}>
          <PrintIcon className="size-10 fill-transparent stroke-2 stroke-white cursor-pointer" />
        </button>
        <button className="bg-red-500 text-white p-3 md:p-4 rounded-full hover:bg-red-700 mb-6 md:mb-10 mt-4 transition-colors">
          <PdfIcon className="size-10 fill-white cursor-pointer" />
        </button>
      </div>
      <div className="flex flex-col md:flex-row justify-around items-center max-w-screen-xl w-full mx-auto my-6 mb-8 px-4" id="grafico-por-mes">
        <div><GraficoVentasMensuales ventas={ventas} selectedYear={selectedYear} /></div>
        <div><GraficoGastosMensuales gastos={gastos} selectedYear={selectedYear} /></div>
      </div>

      {/* Detalles por selección: Ventas y Gastos */}
      <div className="w-full md:max-w-screen-xl mx-auto my-6 grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
        <div className="p-4 border rounded shadow-sm">
          <h3 className="text-base md:text-lg font-semibold mb-2">Detalle de Ventas ({selectedYear})</h3>
          <select value={selectedProducto} onChange={(e) => setSelectedProducto(e.target.value)} className="w-full p-2 border rounded mb-3 text-sm">
            <option value="">Selecciona un producto</option>
            {productosOptions.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {selectedProducto ? (
            ventasPorProducto.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left">Fecha</th>
                      <th className="px-4 py-2 text-right">Importe</th>
                      <th className="px-4 py-2 text-center">Cantidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ventasPorProducto.map((v, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="px-4 py-2">{new Date(v.fecha).toLocaleDateString('es-ES')}</td>
                        <td className="px-4 py-2 text-right">{currencyFormatter.format(Number(v.importe) || 0)}</td>
                        <td className="px-4 py-2 text-center">{v.cantidad || '-'}</td>
                      </tr>
                    ))}
                    <tr className="font-semibold">
                      <td className="px-4 py-2">Total</td>
                      <td className="px-4 py-2 text-right">{currencyFormatter.format(totalPorProducto)}</td>
                      <td className="px-4 py-2 text-center">{cantidadPorProducto}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No hay ventas para este producto en {selectedYear}.</p>
            )
          ) : (
            <p className="text-sm text-gray-500">Selecciona un producto para ver los detalles.</p>
          )}
        </div>

        <div className="p-4 border rounded shadow-sm">
          <h3 className="text-base md:text-lg font-semibold mb-2">Detalle de Gastos ({selectedYear})</h3>
          <select value={selectedGastoName} onChange={(e) => setSelectedGastoName(e.target.value)} className="w-full p-2 border rounded mb-3 text-sm">
            <option value="">Selecciona un gasto</option>
            {gastosOptions.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          {selectedGastoName ? (
            gastosFiltrados.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left">Fecha</th>
                      <th className="px-4 py-2 text-right">Importe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gastosFiltrados.map((g, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="px-4 py-2">{new Date(g.fecha).toLocaleDateString('es-ES')}</td>
                        <td className="px-4 py-2 text-right">{currencyFormatter.format(Number(g.importe) || 0)}</td>
                      </tr>
                    ))}
                    <tr className="font-semibold">
                      <td className="px-4 py-2">Total</td>
                      <td className="px-4 py-2 text-right">{currencyFormatter.format(totalGastoSeleccionado)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No hay registros para este gasto en {selectedYear}.</p>
            )
          ) : (
            <p className="text-sm text-gray-500">Selecciona un gasto para ver los detalles.</p>
          )}
        </div>
      </div>
    </>
  );
}
Anual.requireAuth = true;