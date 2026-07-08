import CrearGasto from "../components/Crear_gasto";
import GastosPanel from "../components/Gastos_panel";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Gastos() {
  const [mostrarGastos, setMostrarGastos] = useState(false);
  const [gastos, setGastos] = useState([]);
  const [deletingId, setDeletingId] = useState(null);
  const [editandoGasto, setEditandoGasto] = useState(null);
  const [formEdit, setFormEdit] = useState({
    nombre_gasto: "",
    importe: "",
    forma_pago: "",
    fecha: "",
  });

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
    cargarGastos();
  }, [cargarGastos]);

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

  const handleGastoEditado = useCallback(() => {
    cargarGastos();
    setMensaje("Lista de gastos actualizada");
    setMensajeTipo("success");
    setTimeout(() => setMensaje(null), 2000);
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

  const abrirEditor = (gasto) => {
    setEditandoGasto(gasto.id);
    setFormEdit({
      nombre_gasto: gasto.nombre_gasto,
      importe: gasto.importe,
      forma_pago: gasto.forma_pago,
      fecha: gasto.fecha.split('T')[0],
    });
  };

  const cerrarEditor = () => {
    setEditandoGasto(null);
    setFormEdit({
      nombre_gasto: "",
      importe: "",
      forma_pago: "",
      fecha: "",
    });
  };

  const handleEditChange = (e) => {
    setFormEdit({
      ...formEdit,
      [e.target.name]: e.target.value,
    });
  };

  const guardarEdicion = async (id) => {
    try {
      const { error } = await supabase
        .from("GASTOS_REALIZADOS")
        .update({
          nombre_gasto: formEdit.nombre_gasto,
          importe: parseFloat(formEdit.importe),
          forma_pago: formEdit.forma_pago,
          fecha: formEdit.fecha,
        })
        .eq("id", id);

      if (error) throw error;

      setMensaje("Gasto actualizado con éxito.");
      setMensajeTipo("success");
      setTimeout(() => setMensaje(null), 2000);

      await cargarGastos();
      cerrarEditor();
    } catch (error) {
      console.error(error.message);
      setMensaje("Error al actualizar el gasto.");
      setMensajeTipo("error");
      setTimeout(() => setMensaje(null), 3000);
    }
  };

  return (
    <>
      {mensaje && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all duration-300 ${mensajeTipo === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
          {mensaje}
        </div>
      )}

      <div className="flex flex-col lg:flex-row justify-center items-start gap-12 px-6 lg:mt-8 mb-6">
        <CrearGasto onGastoCreado={handleNuevoGasto} />
        <GastosPanel
          gastos={gastos}
          borrarGasto={borrarGasto}
          deletingId={deletingId}
          onGastoEditado={handleGastoEditado}
        />
      </div>

      <div className="flex justify-center items-center mt-4">
        {!mostrarGastos ? (
          <button
            className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-2.5 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-md hover:shadow-lg mb-10 mt-4 font-medium"
            onClick={handleMostrarGastos}
          >
            Mostrar todos los gastos
          </button>
        ) : (
          <div className="w-full lg:max-w-4xl p-2 sm:p-6 flex flex-col items-start mb-8 overflow-x-auto">
            <div className="w-full mb-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Listado completo de gastos</h2>
              <button
                onClick={() => setMostrarGastos(false)}
                className="text-gray-500 hover:text-gray-700 text-sm"
              >
                Ocultar
              </button>
            </div>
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
                    className="bg-white border-b block sm:table-row mb-4 sm:mb-0 rounded sm:rounded-none shadow sm:shadow-none hover:bg-gray-50 transition-colors"
                  >
                    {editandoGasto === gasto.id ? (
                      <>
                        <td colSpan="2" className="px-4 py-4">
                          <div className="space-y-3">
                            <input
                              type="text"
                              name="nombre_gasto"
                              value={formEdit.nombre_gasto}
                              onChange={handleEditChange}
                              placeholder="Nombre del gasto"
                              className="w-full p-2 border rounded focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            />
                            <input
                              type="number"
                              name="importe"
                              value={formEdit.importe}
                              onChange={handleEditChange}
                              placeholder="Importe"
                              step="0.01"
                              className="w-full p-2 border rounded focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            />
                            <select
                              name="forma_pago"
                              value={formEdit.forma_pago}
                              onChange={handleEditChange}
                              className="w-full p-2 border rounded focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            >
                              <option value="">Seleccionar método</option>
                              <option value="Efectivo">Efectivo</option>
                              <option value="Tarjeta">Tarjeta</option>
                              <option value="Transferencia">Transferencia</option>
                            </select>
                            <input
                              type="date"
                              name="fecha"
                              value={formEdit.fecha}
                              onChange={handleEditChange}
                              className="w-full p-2 border rounded focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => guardarEdicion(gasto.id)}
                              className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition-colors text-sm"
                            >
                              Guardar
                            </button>
                            <button
                              onClick={cerrarEditor}
                              className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600 transition-colors text-sm"
                            >
                              Cancelar
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 font-medium text-gray-900 block sm:table-cell">
                          <div className="space-y-1">
                            <div>
                              <span className="font-semibold text-gray-600">Gasto:</span>{" "}
                              <span className="text-gray-900">{gasto.nombre_gasto}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-gray-600">Importe:</span>{" "}
                              <span className="text-red-600 font-bold">{formatter.format(gasto.importe)}</span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 font-medium text-gray-900 block sm:table-cell">
                          <div className="space-y-1">
                            <div>
                              <span className="font-semibold text-gray-600">Fecha:</span>{" "}
                              <span className="text-gray-700">{new Date(gasto.fecha).toLocaleDateString()}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-gray-600">Método:</span>{" "}
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                {gasto.forma_pago}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 block sm:table-cell">
                          <div className="flex gap-2 items-center">
                            <button
                              onClick={() => abrirEditor(gasto)}
                              className="text-blue-500 hover:text-blue-700 transition-colors"
                              title="Editar gasto"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => borrarGasto(gasto.id)}
                              disabled={deletingId === gasto.id}
                              className={`${deletingId === gasto.id ? 'opacity-60 cursor-not-allowed' : 'text-red-500 hover:text-red-700'} transition-colors`}
                              title="Eliminar gasto"
                            >
                              {deletingId === gasto.id ? (
                                <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              )}
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {gastos.length === 0 && (
              <div className="text-center py-8 text-gray-500 w-full">
                No hay gastos registrados
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}