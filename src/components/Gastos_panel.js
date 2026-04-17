import { useEffect, useState, memo } from "react";
import { supabase } from "../lib/supabaseClient";
import PapeleraIcon from "@/icons/papelera";

function GastosPanel({ gastos: gastosProp, borrarGasto, deletingId, onGastoEditado }) {
  const [localGastos, setLocalGastos] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [formEdit, setFormEdit] = useState({
    nombre_gasto: "",
    forma_pago: "",
    importe: "",
    fecha: "",
  });
  const [mensaje, setMensaje] = useState(null);
  const [mensajeTipo, setMensajeTipo] = useState("");

  // Función para recuperar los gastos si no recibe props
  useEffect(() => {
    const fetchGastos = async () => {
      try {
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
        mostrarMensaje("Error al borrar el gasto", "error");
      } else {
        setLocalGastos((prev) => prev.filter((g) => g.id !== id));
        mostrarMensaje("Gasto eliminado con éxito", "success");
      }
    } catch (error) {
      console.error("Error inesperado al borrar el gasto:", error.message);
      mostrarMensaje("Error inesperado al borrar el gasto", "error");
    }
  };

  const mostrarMensaje = (texto, tipo) => {
    setMensaje(texto);
    setMensajeTipo(tipo);
    setTimeout(() => setMensaje(null), 2000);
  };

  const abrirEditor = (gasto) => {
    setEditandoId(gasto.id);
    setFormEdit({
      nombre_gasto: gasto.nombre_gasto,
      forma_pago: gasto.forma_pago,
      importe: gasto.importe,
      fecha: gasto.fecha.split('T')[0],
    });
  };

  const cerrarEditor = () => {
    setEditandoId(null);
    setFormEdit({
      nombre_gasto: "",
      forma_pago: "",
      importe: "",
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
          forma_pago: formEdit.forma_pago,
          importe: parseFloat(formEdit.importe),
          fecha: formEdit.fecha,
        })
        .eq("id", id);

      if (error) throw error;

      mostrarMensaje("Gasto actualizado con éxito", "success");

      // Actualizar el estado local o llamar al callback
      if (typeof gastosProp !== "undefined") {
        if (onGastoEditado) onGastoEditado();
      } else {
        const { data } = await supabase
          .from("GASTOS_REALIZADOS")
          .select("id, nombre_gasto, forma_pago, importe, fecha")
          .order("fecha", { ascending: false })
          .limit(4);
        
        if (data) setLocalGastos(data);
      }
      
      cerrarEditor();
    } catch (error) {
      console.error("Error al actualizar el gasto:", error.message);
      mostrarMensaje("Error al actualizar el gasto", "error");
    }
  };

  const displayGastos = typeof gastosProp !== "undefined" ? gastosProp.slice(0, 4) : localGastos;
  const formatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

  return (
    <div className="p-6 w-full lg:w-96 max-h-[33rem] border border-gray-200 rounded-xl shadow-lg bg-white hover:shadow-xl transition-shadow duration-300">
      {/* Mensaje flotante */}
      {mensaje && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all duration-300 ${
          mensajeTipo === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {mensaje}
        </div>
      )}

      {/* Header con ícono decorativo */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <div className="w-8 h-0.5 bg-gradient-to-r from-transparent to-red-500"></div>
        <h1 className="text-xl font-bold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
          Últimos gastos
        </h1>
        <div className="w-8 h-0.5 bg-gradient-to-l from-transparent to-red-500"></div>
      </div>
      
      <p className="text-xs text-gray-400 text-center mb-3">Los 4 gastos más recientes</p>

      {displayGastos.length > 0 ? (
        <ul className="flex flex-col gap-3 max-h-[26rem] overflow-y-auto px-1 custom-scrollbar">
          {displayGastos.map((gasto) => (
            <li
              key={gasto.id}
              className="group relative bg-gray-50 rounded-lg p-3 transition-all duration-200 hover:bg-gray-100 hover:shadow-md border border-gray-100"
            >
              {editandoId === gasto.id ? (
                // Modo edición
                <div className="space-y-2">
                  <input
                    type="text"
                    name="nombre_gasto"
                    value={formEdit.nombre_gasto}
                    onChange={handleEditChange}
                    placeholder="Nombre del gasto"
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    autoFocus
                  />
                  <select
                    name="forma_pago"
                    value={formEdit.forma_pago}
                    onChange={handleEditChange}
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  >
                    <option value="">Seleccionar método</option>
                    <option value="Efectivo">💵 Efectivo</option>
                    <option value="Tarjeta">💳 Tarjeta</option>
                    <option value="Transferencia">🏦 Transferencia</option>
                  </select>
                  <input
                    type="number"
                    name="importe"
                    value={formEdit.importe}
                    onChange={handleEditChange}
                    placeholder="Importe"
                    step="0.01"
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <input
                    type="date"
                    name="fecha"
                    value={formEdit.fecha}
                    onChange={handleEditChange}
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => guardarEdicion(gasto.id)}
                      className="flex-1 bg-green-500 text-white px-3 py-1.5 rounded text-sm hover:bg-green-600 transition-colors font-medium"
                    >
                      ✓ Guardar
                    </button>
                    <button
                      onClick={cerrarEditor}
                      className="flex-1 bg-gray-400 text-white px-3 py-1.5 rounded text-sm hover:bg-gray-500 transition-colors font-medium"
                    >
                      ✗ Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                // Modo visualización
                <>
                  <div className="flex justify-between items-start">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Producto</span>
                        <div className="flex-1 h-px bg-gray-200"></div>
                      </div>
                      <p className="text-sm font-medium text-gray-800 break-words">
                        {gasto.nombre_gasto}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">
                            Método
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-700">
                            <span>
                              {gasto.forma_pago === "Efectivo" && "💵"}
                              {gasto.forma_pago === "Tarjeta" && "💳"}
                              {gasto.forma_pago === "Transferencia" && "🏦"}
                            </span>
                            {gasto.forma_pago}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">
                            Fecha
                          </span>
                          <p className="text-xs text-gray-600">
                            📅 {new Date(gasto.fecha).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="pt-1">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">
                          Importe
                        </span>
                        <p className="text-lg font-bold text-red-600">
                          {formatter.format(gasto.importe)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => abrirEditor(gasto)}
                        className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all duration-200"
                        title="Editar gasto"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" 
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => (borrarGasto ? borrarGasto(gasto.id) : borrarInterno(gasto.id))}
                        disabled={deletingId === gasto.id}
                        className={`p-1.5 rounded-lg transition-all duration-200 ${
                          deletingId === gasto.id 
                            ? 'opacity-60 cursor-not-allowed' 
                            : 'text-red-500 hover:text-red-700 hover:bg-red-50'
                        }`}
                        title="Borrar gasto"
                      >
                        {deletingId === gasto.id ? (
                          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" 
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-3">💰</div>
          <p className="text-gray-400 text-sm">No hay gastos registrados</p>
          <p className="text-xs text-gray-300 mt-1">Comienza añadiendo tu primer gasto</p>
        </div>
      )}
      
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}

export default memo(GastosPanel);