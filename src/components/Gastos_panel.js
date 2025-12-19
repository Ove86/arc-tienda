import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import PapeleraIcon from "@/icons/papelera";

export default function GastosPanel() {
  const [gastos, setGastos] = useState([]); // Estado para almacenar los gastos

  // Función para recuperar los gastos
  useEffect(() => {
    const fetchGastos = async () => {
      try {
        // Recuperar las 5 primeras gastos ordenadas por fecha descendente
        const { data, error } = await supabase
          .from("GASTOS_REALIZADOS")
          .select("id, nombre_gasto, forma_pago, importe, fecha")
          .order("fecha", { ascending: false })
          .limit(4);

        if (error) {
          console.error("Error al obtener los gastos:", error.message);
        } else {
          setGastos(data); // Guardar los datos de las gastos
        }
      } catch (error) {
        console.error("Error inesperado:", error.message);
      }
    };

    fetchGastos();
  }, []);

  // Función para eliminar un gasto
  const borrarGasto = async (id) => {
    const confirmar = confirm("¿Seguro que quieres borrar este gasto?");

    if (confirmar) {
            try {
        const { error } = await supabase
          .from("GASTOS_REALIZADOS")
          .delete()
          .eq("id", id);
  
        if (error) {
          console.error("Error al borrar el gasto:", error.message);
        } else {
          // Actualizar el estado para reflejar los cambios
          setGastos(gastos.filter((gasto) => gasto.id !== id));
        }
      } catch (error) {
        console.error("Error inesperado al borrar el gasto:", error.message);
      }
    }else{
      return
    }
  }
  
  return (
    <div className="p-6 text-center w-full lg:w-96 max-h-96 border border-gray-300 rounded-lg shadow-md scrollbar-y">
      <h1 className="text-xl font-semibold mb-2 text-center">Últimos gastos realizados</h1>

      {gastos.length > 0 ? (
        <ul className=" flex flex-col p-4 gap-2">
          {gastos.map((gasto) => (
            <li
              key={gasto.id}
              className="flex justify-between text-xs px-2  last:border-b-0 border-x-0 border-b border-gray-200"
            >
              <div className="flex flex-col w-full text-left">
                <p className="font-semibold text-gray-500">
                  Producto:<span className=" text-gray-800"> {gasto.nombre_gasto}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Método de Pago:<span className="text-gray-800"> {gasto.forma_pago}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Importe:<span className="text-gray-800"> {gasto.importe}</span> €
                </p>
                <p className="font-semibold text-gray-500">
                  Fecha: <span className="text-gray-800">{new Date(gasto.fecha).toLocaleDateString()}</span>
                </p>
              </div>
              <button onClick={() => borrarGasto(gasto.id)} title="Borrar">
                <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600">No hay gastos recientes.</p>
      )}
    </div>
  );
}
