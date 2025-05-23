import Layout from "@/components/Layout";
import CrearGasto from "@/components/Crear_gasto";
import GastosPanel from "@/components/Gastos_panel";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";

export default function Gastos() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  
  useEffect(() => {
    const fetchData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/");
      return;
      } else {
      setUser(session.user);
      }
    };
    
    fetchData();
  }, []);
    

  const [mostrarGastos, setMostrarGastos] = useState(false);
  const [gastos, setGastos] = useState([]);

  const handleMostrarGastos = async () => {
    setMostrarGastos(true);
    // Obtener los gastos de la base de datos
    const { data, error } = await supabase
      .from("gastos_realizados")
      .select("*")
      .order("fecha", { ascending: false });
    if (!error) {
      setGastos(data);
    }
  };

  return (
    <Layout title="Gastos">
      <div className="flex flex-col lg:flex-row justify-center items-start gap-12 px-6 lg:mt-8 mb-6">
        <CrearGasto />  
        <GastosPanel />
      </div>
      <div className="flex justify-center items-center mt-4">
        {!mostrarGastos ? (
          <button
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-700 mb-10 mt-4"
            onClick={handleMostrarGastos}
          >
            Mostrar todos los gastos
          </button>
        ) : (
          <div className="w-full p-6 flex flex-col items-start mb-8">
            <h2 className="text-xl font-bold mb-4">Todos los gastos</h2>
            <table className="w-full border text-center max-md:scroll-x">
              <tr className="border-b">
                <th className="lg:px-4 lg:py-2 max-md:text-sm">Gasto</th>
                <th className="lg:px-4 lg:py-2 max-md:text-sm">Coste</th>
                <th className="lg:px-4 lg:py-2 max-md:text-sm">Fecha
                  <button className="ml-2 text-red-500 hover:text-gray-900 max-md:text-sm" onClick={() => setGastos(gastos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)))}>
                  ⮁
                  </button>
                </th>
                <th className="lg:px-4 lg:py-2 max-md:text-sm">Método de Pago</th>
              </tr>
              {gastos.map((gasto) => (
                <tr key={gasto.id} className="border-b">
                  <td className="lg:px-4 lg:py-2 max-md:text-sm">{gasto.gasto}</td>
                  <td className="lg:px-4 lg:py-2 max-md:text-sm">${gasto.coste}</td>
                  <td className="lg:px-4 lg:py-2 max-md:text-sm">{gasto.fecha}</td>
                  <td className="lg:px-4 lg:py-2 max-md:text-sm">{gasto.metodo_pago}</td>
                </tr>
              ))}
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
