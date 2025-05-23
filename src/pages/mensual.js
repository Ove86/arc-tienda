import Layout from "@/components/Layout";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";

function getMonthRange(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);
  console.log("end:", end);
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
        .select("precio, fecha")
        .gte("fecha", start)
        .lte("fecha", end);

      // Fetch gastos_realizados
      const { data: gastosData, error: gastosError } = await supabase
        .from("gastos_realizados")
        .select("coste, fecha")
        .gte("fecha", start)
        .lte("fecha", end);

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
      <h1>Comparación Mensual</h1>
      {loading ? (
        <p>Cargando...</p>
      ) : (
        <div>
          <p>Total Ventas: {totalVentas} €</p>
          <p>Total Gastos: {totalGastos} €</p>
          <p>
            Diferencia: {totalVentas - totalGastos} €
          </p>
          {/* Aquí puedes agregar tu gráfico de barras */}
        </div>
      )}
    </Layout>
  );
}