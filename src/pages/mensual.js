import ImprimirMensual from "@/components/ImprimirMensual";
import Layout from "@/components/Layout";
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
        .from("ventas_realizadas")
        .select("producto, precio, fecha")
        .gte("fecha", start)
        .lte("fecha", end)
        .order("fecha", { ascending: true });

      // Fetch gastos_realizados
      const { data: gastosData, error: gastosError } = await supabase
        .from("gastos_realizados")
        .select("gasto, coste, fecha")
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
  const totalVentas = ventas.reduce((sum, v) => sum + (v.precio || 0), 0);
  const totalGastos = gastos.reduce((sum, g) => sum + (g.coste || 0), 0);

  return (
    <Layout title="Resumen Mensual">
      <div className="flex justify-around max-w-screen-xl w-full mx-auto my-6 flex-col lg:flex-row max-md:gap-6 items-center lg:items-start">
        {loading ? (
          <p>Cargando...</p>
        ) : (
          <div className="p-6 border border-gray-500 rounded-lg shadow-lg w-96 scroll-auto max-h-96">
            <h2 className="text-xl font-semibold mb-6 text-red-500">Ventas</h2>
            <div className="flex flex-col">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border-b border-gray-300 text-center py-2 px-4">Producto</th>
                    <th className="border-b border-gray-300 text-center py-2 px-4">Precio</th>
                    <th className="border-b border-gray-300 text-center py-2 px-4">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {ventas.map((venta, index) => (
                  <tr key={index} className="text-center">                
                    <td className="text-sm text-black py-2 px-4">{venta.producto}</td>
                    <td className="text-sm text-black py-2 px-4">{venta.precio} €</td>
                    <td className="text-sm text-black py-2 px-4">{new Date(venta.fecha).toLocaleDateString()}</td>
                  </tr>
                  ))}
                </tbody>
              </table>              
            </div>
          </div>
            )}
          <div className="p-6 border border-gray-500 rounded-lg shadow-lg w-96 scroll-auto max-h-96">
            <h2 className="text-xl font-semibold mb-6 text-red-500">Gastos</h2>
            <div className="flex flex-col">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border-b border-gray-300 text-center py-2 px-4">Gasto</th>
                    <th className="border-b border-gray-300 text-center py-2 px-4">Coste</th>
                    <th className="border-b border-gray-300 text-center py-2 px-4">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {gastos.map((gasto, index) => (
                  <tr key={index} className="text-center">                
                    <td className="text-sm text-black py-2 px-4">{gasto.gasto}</td>
                    <td className="text-sm text-black py-2 px-4">{gasto.coste} €</td>
                    <td className="text-sm text-black py-2 px-4">{new Date(gasto.fecha).toLocaleDateString()}</td>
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
          <p className="max-md:text-center"><strong>Total Gastos:</strong> {totalGastos} €</p>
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
    </Layout>
    
  )
}