import CrearGasto from "@/components/Crear_gasto";
import GastosPanel from "@/components/Gastos_panel";
import PapeleraIcon from "@/icons/papelera";
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Gastos() {
  const [mostrarGastos, setMostrarGastos] = useState(false);
  const [gastos, setGastos] = useState([]);

  const handleMostrarGastos = async () => {
    setMostrarGastos(true);

    const { data, error } = await supabase
      .from("GASTOS_REALIZADOS")
      .select("id, nombre_gasto, forma_pago, importe, fecha")
      .order("fecha", { ascending: false });

    if (!error) {
      setGastos(data);
    } else {
      console.error(error);
    }
  };

  const borrarGasto = async (id) => {
    if (!confirm("¿Seguro que quieres borrar este gasto?")) return;

    try {
      const { error } = await supabase
        .from("GASTOS_REALIZADOS")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setGastos((prev) => prev.filter((g) => g.id !== id));
      alert("Gasto eliminado con éxito.");
    } catch (error) {
      console.error(error.message);
      alert("Error al borrar el gasto.");
    }
  };

  return (
    <>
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
          <div className="w-full lg:max-w-4xl p-2 sm:p-6 flex flex-col items-start mb-8 overflow-x-auto">
            <table className="min-w-full text-sm text-left text-gray-500">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 hidden sm:table-header-group">
                <tr>
                  <th className="px-4 py-3">Gasto / Importe</th>
                  <th className="px-4 py-3">Fecha / Método</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {gastos.map((gasto) => (
                  <tr
                    key={gasto.id}
                    className="bg-white border-b block sm:table-row mb-4 sm:mb-0 rounded sm:rounded-none shadow sm:shadow-none"
                  >
                    <td className="px-4 py-2 font-medium text-gray-900 block sm:table-cell">
                      <div>
                        <span className="font-bold">Gasto:</span>{" "}
                        {gasto.nombre_gasto}
                      </div>
                      <div>
                        <span className="font-bold">Importe:</span>{" "}
                        {gasto.importe} €
                      </div>
                    </td>

                    <td className="px-4 py-2 font-medium text-gray-900 block sm:table-cell">
                      <div>
                        <span className="font-bold">Fecha:</span>{" "}
                        {new Date(gasto.fecha).toLocaleDateString()}
                      </div>
                      <div>
                        <span className="font-bold">Método:</span>{" "}
                        {gasto.forma_pago}
                      </div>
                    </td>

                    <td className="px-4 py-2 block sm:table-cell">
                      <button onClick={() => borrarGasto(gasto.id)}>
                        <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
