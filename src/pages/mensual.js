import PdfIcon from "@/icons/pdf";
import PrintIcon from "@/icons/print";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";

function getMonthRange(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const start = new Date(year, month, 2);
  const end = new Date(year, month + 1, 0);
  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

export default function Mensual() {
  const [ventas, setVentas] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { start, end } = getMonthRange();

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

      if (!ventasError && ventasData) setVentas(ventasData);
      if (!gastosError && gastosData) setGastos(gastosData);
      setLoading(false);
    };

    fetchData();
  }, []);

  // Sumar precios y gastos
  const totalVentas = ventas.reduce((sum, v) => sum + (v.importe || 0), 0);
  const totalGastos = gastos.reduce((sum, g) => sum + (g.importe || 0), 0);

  // Agrupar ventas por producto y sumar cantidades y precios
  const ventasAgrupadas = ventas.reduce((acc, venta) => {
    const key = venta.nombre_producto;
    if (!acc[key]) {
      acc[key] = { ...venta, cantidad: 0, total: 0 };
    }
    acc[key].cantidad += venta.cantidad || 0;
    acc[key].total += venta.importe || 0;
    return acc;
  }, {});
  const ventasArray = Object.values(ventasAgrupadas);

  return (
    <>
      <div className="flex justify-around max-w-screen-xl w-full mx-auto my-6 flex-col lg:flex-row max-md:gap-6 items-center lg:items-start px-2">
        {loading ? (
          <p>Cargando...</p>
        ) : (
          <div className="p-6 border border-gray-500 rounded-lg shadow-lg w-full max-w-md lg:w-[500px] scroll-auto max-h-96 overflow-x-auto">
            <h2 className="text-xl font-semibold mb-6 text-red-500">Ventas</h2>
            <div className="flex flex-col">
              <table className="w-full border-collapse min-w-[400px]">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-2 py-3">Producto</th>
                    <th className="px-2 py-3">Cantidad</th>
                    <th className="px-2 py-3">Importe</th>
                    <th className="px-2 py-3">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {ventasArray.map((venta, index) => (
                  <tr key={index} className="bg-white border-b text-center">                
                    <td className="px-2 py-2 font-medium text-sm">{venta.nombre_producto}</td>
                    <td className="px-2 py-2 font-medium text-sm">{venta.cantidad}</td>
                    <td className="px-2 py-2 font-medium text-sm">{venta.total.toFixed(2)} €</td>
                    <td className="px-2 py-2 font-medium text-sm">{new Date(venta.fecha).toLocaleDateString()}</td>
                  </tr>
                  ))}
                </tbody>
              </table>              
            </div>
          </div>
            )}
          <div className="p-6 border border-gray-500 rounded-lg shadow-lg w-full max-w-md scroll-auto max-h-96 overflow-x-auto">
            <h2 className="text-xl font-semibold mb-6 text-red-500">Gastos</h2>
            <div className="flex flex-col">
              <table className="w-full border-collapse min-w-[350px]">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 text-left">
                  <tr>
                    <th className="px-2 py-3">Gasto</th>
                    <th className="px-2 py-3">Importe</th>
                    <th className="px-2 py-3">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {gastos.map((gasto, index) => (
                  <tr key={index} className="bg-white border-b text-left">                
                    <td className="px-2 py-2 font-medium text-gray-900 text-sm">{gasto.nombre_gasto}</td>
                    <td className="px-2 py-2 font-medium text-gray-900 text-sm">{gasto.importe} €</td>
                    <td className="px-2 py-2 font-medium text-gray-900 text-sm">{new Date(gasto.fecha).toLocaleDateString()}</td>
                  </tr>
                  ))}
                </tbody>
              </table>              
            </div>
          </div>

      </div>
      <div className="flex max-w-xl justify-between items-center mt-10 mx-auto flex-col lg:flex-row mb-8"> 
        <div className="mb-8 lg:0">
          <h2 className="max-md:text-center text-2xl font-bold text-red-500">Resumen Mensual</h2>
          <p className="max-md:text-center text-xs mb-6">Desde {new Date(getMonthRange().start).toLocaleDateString()} hasta {new Date(getMonthRange().end).toLocaleDateString()}</p>
          <p className="max-md:text-center"><strong>Total Ventas: </strong> {totalVentas} €</p>
          <p className="max-md:text-center"><strong>Total Gastos:</strong> {totalGastos.toFixed(2)} €</p>
          <p className="max-md:text-center font-semibold">Diferencia: 
            {totalVentas - totalGastos < 0 ? (
              <span className="text-red-500"> {(totalVentas - totalGastos).toFixed(2)} €</span>
            ) : (
              <span className="text-green-500"> {(totalVentas - totalGastos).toFixed(2)} €</span>
            )}
          </p>
        </div>
        <button className="bg-red-500 text-white p-4 rounded-full hover:bg-red-700 mb-10 mt-4 transition-colors lg:ml-8" onClick={() => ImprimirMes(gastos, ventas)}>
          <PrintIcon className="size-10 fill-transparent stroke-2 stroke-white cursor-pointer"/>
        </button>
        <button className="bg-red-500 text-white p-4 rounded-full hover:bg-red-700 mb-10 mt-4 transition-colors">
          <PdfIcon className="size-10 fill-white cursor-pointer"/>
        </button>
      </div>
    </>
  )
}

Mensual.requireAuth = true;