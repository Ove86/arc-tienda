import { useEffect, useState, memo } from "react";
import { supabase } from "../lib/supabaseClient";
import PapeleraIcon from "@/icons/papelera";

function GastosPanel({ gastos: gastosProp, borrarGasto, deletingId }) {
  const [localGastos, setLocalGastos] = useState([]);

  // Función para recuperar los gastos si no recibe props
  useEffect(() => {
    const fetchGastos = async () => {
      try {
        // Recuperar las 4 primeras gastos ordenadas por fecha descendente
        const { data, error } = await supabase
          .from("GASTOS_REALIZADOS")
          .select("id, nombre_gasto, forma_pago, importe, fecha")
          .order("fecha", { ascending: false })
          .limit(4);

        if (error) {
          console.error("Error al obtener los gastos:", error.message);
        } else {
          setLocalGastos(data || []);
        }
      } catch (error) {
        console.error("Error inesperado:", error.message);
      }
    };

    if (typeof gastosProp === "undefined") {
      fetchGastos();
    }
  }, [gastosProp]);

  const borrarInterno = async (id) => {
    const confirmar = confirm("¿Seguro que quieres borrar este gasto?");

    if (!confirmar) return;

    try {
      const { error } = await supabase
        .from("GASTOS_REALIZADOS")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Error al borrar el gasto:", error.message);
      } else {
        setLocalGastos((prev) => prev.filter((g) => g.id !== id));
      }
    } catch (error) {
      console.error("Error inesperado al borrar el gasto:", error.message);
    }
  };

  const displayGastos = typeof gastosProp !== "undefined" ? (gastosProp.slice(0, 4)) : localGastos;

  const formatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });


  
  return (
    <div className="p-6 text-center w-full lg:w-96 max-h-96 border border-gray-300 rounded-lg shadow-md scrollbar-y">
      <h1 className="text-xl font-semibold mb-2 text-center">Últimos gastos realizados</h1>

      {displayGastos.length > 0 ? (
        <ul className=" flex flex-col p-4 gap-2">
          {displayGastos.map((gasto) => (
            <li
              key={gasto.id}
              className="flex justify-between text-xs px-2 last:border-b-0 border-x-0 border-b border-gray-200 transition-colors duration-150 hover:bg-gray-50"
            >
              <div className="flex flex-col w-full text-left">
                <p className="font-semibold text-gray-500">
                  Producto:<span className=" text-gray-800"> {gasto.nombre_gasto}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Método de Pago:<span className="text-gray-800"> {gasto.forma_pago}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Importe:<span className="text-gray-800"> {formatter.format(gasto.importe)}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Fecha: <span className="text-gray-800">{new Date(gasto.fecha).toLocaleDateString()}</span>
                </p>
              </div>
              <button
                onClick={() => (borrarGasto ? borrarGasto(gasto.id) : borrarInterno(gasto.id))}
                disabled={deletingId === gasto.id}
                title="Borrar"
                className={`${deletingId === gasto.id ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                {deletingId === gasto.id ? (
                  <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                )}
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

export default memo(GastosPanel);
