import CrearGasto from "@/components/Crear_gasto";
import GastosPanel from "@/components/Gastos_panel";
import PapeleraIcon from "@/icons/papelera";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Gastos() {
  const [mostrarGastos, setMostrarGastos] = useState(false);
  const [gastos, setGastos] = useState([]);
  const [deletingId, setDeletingId] = useState(null);

  const [mensaje, setMensaje] = useState(null);
  const [mensajeTipo, setMensajeTipo] = useState("");

  const formatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

  const cargarGastos = useCallback(async () => {
    const { data, error } = await supabase
      .from("GASTOS_REALIZADOS")
      .select("id, nombre_gasto, forma_pago, importe, fecha")
      .order("fecha", { ascending: false });

    if (!error) {
      setGastos(data || []);
    } else {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    // cargar gastos al montar para que el panel muestre los últimos gastos
    cargarGastos();
  }, []);

  const handleMostrarGastos = async () => {
    setMostrarGastos(true);
    await cargarGastos();
  };

  const handleNuevoGasto = useCallback((newGasto) => {
    if (newGasto) {
      setGastos((prev) => [newGasto, ...prev]);
    } else {
      cargarGastos();
    }
  }, [cargarGastos]);

  const borrarGasto = useCallback(async (id) => {
    if (!confirm("¿Seguro que quieres borrar este gasto?")) return;

    const previous = gastos;
    setGastos((prev) => prev.filter((g) => g.id !== id));
    setDeletingId(id);

    try {
      const { error } = await supabase
        .from("GASTOS_REALIZADOS")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setMensaje("Gasto eliminado con éxito.");
      setMensajeTipo("success");
      setTimeout(() => setMensaje(null), 2000);
    } catch (error) {
      console.error(error.message);
      setGastos(previous);
      setMensaje("Error al borrar el gasto.");
      setMensajeTipo("error");
      setTimeout(() => setMensaje(null), 3000);
    } finally {
      setDeletingId(null);
    }
  }, [gastos]);


  return (
    <>
      {mensaje && (
        <div className={`mx-auto mb-4 p-2 rounded ${mensajeTipo === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {mensaje}
        </div>
      )}

      <div className="flex flex-col lg:flex-row justify-center items-start gap-12 px-6 lg:mt-8 mb-6">
        <CrearGasto onGastoCreado={handleNuevoGasto} />
        <GastosPanel gastos={gastos} borrarGasto={borrarGasto} deletingId={deletingId} />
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
                        {formatter.format(gasto.importe)}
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
                      <button onClick={() => borrarGasto(gasto.id)} disabled={deletingId === gasto.id} className={`${deletingId === gasto.id ? 'opacity-60 cursor-not-allowed' : ''}`}>
                        {deletingId === gasto.id ? (
                          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                        )}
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
