import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import PapeleraIcon from "../icons/papelera";
import PrintIcon from "../icons/print";
import EditIcon from "../icons/edit";
import ImprimirVenta from "./ImprimirVenta";

export default function VentasPanel() {
  const [ventas, setVentas] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [ventaImprimir, setVentaImprimir] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [mensajeTipo, setMensajeTipo] = useState("");
  const [formEdit, setFormEdit] = useState({
    nombre_producto: "",
    cantidad: "",
    forma_pago: "",
    importe: "",
    fecha: "",
  });

  // Función para recuperar las ventas
  useEffect(() => {
    fetchVentas();
    fetchMetodosPago();
  }, []);

  const fetchMetodosPago = async () => {
    try {
      const { data, error } = await supabase
        .from("FORMAS_PAGO")
        .select("tipo_pago")
        .order("tipo_pago");

      if (error) throw error;
      setMetodosPago(data || []);
    } catch (error) {
      console.error("Error al obtener las formas de pago:", error);
      mostrarMensaje("Error al cargar los métodos de pago", "error");
    }
  };

  const fetchVentas = async () => {
    try {
      const { data, error } = await supabase
        .from("VENTAS_REALIZADAS")
        .select("id, nombre_producto, cantidad, forma_pago, importe, fecha")
        .order("fecha", { ascending: false })
        .limit(4);

      if (error) {
        console.error("Error al obtener las ventas:", error.message);
        mostrarMensaje("Error al cargar las ventas", "error");
      } else {
        setVentas(data || []);
      }
    } catch (error) {
      console.error("Error inesperado:", error.message);
      mostrarMensaje("Error inesperado al cargar las ventas", "error");
    }
  };

  const mostrarMensaje = (texto, tipo) => {
    setMensaje(texto);
    setMensajeTipo(tipo);
    setTimeout(() => setMensaje(null), 2000);
  };

  // Función para eliminar una venta
  const borrarVenta = async (id) => {
    const confirmar = confirm("¿Seguro que quieres borrar esta venta?");
    if (!confirmar) return;

    try {
      const { error } = await supabase
        .from("VENTAS_REALIZADAS")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Error al borrar la venta:", error.message);
        mostrarMensaje("Error al borrar la venta", "error");
      } else {
        setVentas(ventas.filter((venta) => venta.id !== id));
        mostrarMensaje("Venta eliminada con éxito", "success");
      }
    } catch (error) {
      console.error("Error inesperado al borrar la venta:", error.message);
      mostrarMensaje("Error inesperado al borrar la venta", "error");
    }
  };

  // Función para imprimir una venta
  const imprimirVenta = (venta) => {
    setVentaImprimir(venta);
  };

  const cerrarImpresion = () => {
    setVentaImprimir(null);
  };

  // Funciones para editar venta
  const abrirEditor = (venta) => {
    setEditandoId(venta.id);
    setFormEdit({
      nombre_producto: venta.nombre_producto ?? "",
      cantidad: venta.cantidad ?? "",
      forma_pago: venta.forma_pago ?? "",
      importe: venta.importe ?? "",
      fecha: typeof venta.fecha === "string" ? venta.fecha.split("T")[0] : "",
    });
  };

  const cerrarEditor = () => {
    setEditandoId(null);
    setFormEdit({
      nombre_producto: "",
      cantidad: "",
      forma_pago: "",
      importe: "",
      fecha: "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setFormEdit((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const guardarEdicion = async (id) => {
    const cantidad = Number(formEdit.cantidad);
    const importe = Number(formEdit.importe);
    const fecha = new Date(`${formEdit.fecha}T00:00:00`);

    if (
      !formEdit.nombre_producto.trim() ||
      !formEdit.forma_pago ||
      !String(formEdit.cantidad ?? "").trim() ||
      !String(formEdit.importe ?? "").trim() ||
      !formEdit.fecha ||
      !Number.isInteger(cantidad) ||
      !Number.isFinite(importe) ||
      Number.isNaN(fecha.getTime())
    ) {
      mostrarMensaje("Comprueba que todos los campos tengan valores válidos", "error");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("VENTAS_REALIZADAS")
        .update({
          nombre_producto: formEdit.nombre_producto.trim(),
          cantidad,
          forma_pago: formEdit.forma_pago,
          importe,
          fecha: fecha.toISOString(),
        })
        .eq("id", id)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        mostrarMensaje("No se actualizó la venta: comprueba que exista y que tengas permisos para editarla", "error");
        return;
      }

      mostrarMensaje("Venta actualizada con éxito", "success");
      await fetchVentas(); // Recargar las ventas después de editar
      cerrarEditor();
    } catch (error) {
      console.error("Error al actualizar la venta:", error);
      mostrarMensaje("Error al actualizar la venta", "error");
    }
  };

  const formatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

  return (
    <div className="p-6 w-full lg:w-96 max-h-[32rem] border border-gray-200 rounded-xl shadow-lg bg-white hover:shadow-xl transition-shadow duration-300 overflow-y-auto custom-scrollbar">
      {/* Mensaje flotante */}
      {mensaje && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all duration-300 ${
          mensajeTipo === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {mensaje}
        </div>
      )}

      {/* Header con diseño mejorado */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <div className="w-8 h-0.5 bg-gradient-to-r from-transparent to-green-500"></div>
        <h1 className="text-xl font-bold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
          Últimas ventas
        </h1>
        <div className="w-8 h-0.5 bg-gradient-to-l from-transparent to-green-500"></div>
      </div>
      
      <p className="text-xs text-gray-400 text-center mb-3">Las 4 ventas más recientes</p>

      {ventas.length > 0 ? (
        <ul className="flex flex-col gap-3 max-h-[26rem] overflow-y-auto px-1">
          {ventas.map((venta) => (
            <li
              key={venta.id}
              className="group relative bg-gradient-to-br from-gray-50 to-white rounded-lg p-3 transition-all duration-200 hover:shadow-md border border-gray-100 hover:border-green-200"
            >
              {editandoId === venta.id ? (
                // Modo edición
                <div className="space-y-2">
                  <input
                    type="text"
                    name="nombre_producto"
                    value={formEdit.nombre_producto}
                    onChange={handleEditChange}
                    placeholder="Nombre del producto"
                    className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                    autoFocus
                  />
                  <input
                    type="number"
                    name="cantidad"
                    value={formEdit.cantidad}
                    onChange={handleEditChange}
                    placeholder="Cantidad"
                    className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                  <select
                    name="forma_pago"
                    value={formEdit.forma_pago}
                    onChange={handleEditChange}
                    className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  >
                    <option value="">Seleccionar método</option>
                    {metodosPago.map((metodo) => (
                      <option key={metodo.tipo_pago} value={metodo.tipo_pago}>
                        {metodo.tipo_pago}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    name="importe"
                    value={formEdit.importe}
                    onChange={handleEditChange}
                    placeholder="Importe"
                    step="0.01"
                    className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                  <input
                    type="date"
                    name="fecha"
                    value={formEdit.fecha}
                    onChange={handleEditChange}
                    className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => guardarEdicion(venta.id)}
                      className="flex-1 bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-600 transition-colors font-medium"
                    >
                      ✓ Guardar
                    </button>
                    <button
                      onClick={cerrarEditor}
                      className="flex-1 bg-gray-400 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-gray-500 transition-colors font-medium"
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
                      {/* Producto */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Producto</span>
                        <div className="flex-1 h-px bg-gray-200"></div>
                      </div>
                      <p className="text-sm font-medium text-gray-800 break-words">
                        {venta.nombre_producto}
                      </p>
                      
                      {/* Cantidad e Importe */}
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">
                            Cantidad
                          </span>
                          <p className="text-sm font-semibold text-gray-700">
                            {venta.cantidad}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">
                            Importe
                          </span>
                          <p className="text-lg font-bold text-green-600">
                            {formatter.format(venta.importe)}
                          </p>
                        </div>
                      </div>
                      
                      {/* Método de pago y Fecha */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">
                            Método
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                            <span>
                              {venta.forma_pago === "Efectivo"}
                              {venta.forma_pago === "Tarjeta"}
                              {venta.forma_pago === "Transferencia"}
                            </span>
                            {venta.forma_pago}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">
                            Fecha
                          </span>
                          <p className="text-xs text-gray-600">
                            📅 {new Date(venta.fecha).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Botones de acción */}
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => abrirEditor(venta)}
                        className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all duration-200"
                        title="Editar venta"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" 
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => imprimirVenta(venta)}
                        className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200"
                        title="Imprimir venta"
                      >
                        <PrintIcon className="stroke-green-700 stroke-2 hover:stroke-black fill-white size-4" />
                      </button>
                      <button
                        onClick={() => borrarVenta(venta.id)}
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200"
                        title="Borrar venta"
                      >
                        <PapeleraIcon className="w-4 h-4" />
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
          <div className="text-6xl mb-3">🛒</div>
          <p className="text-gray-400 text-sm">No hay ventas registradas</p>
          <p className="text-xs text-gray-300 mt-1">Comienza registrando tu primera venta</p>
        </div>
      )}

      {/* Componente de impresión */}
      {ventaImprimir && (
        <ImprimirVenta 
          venta={ventaImprimir} 
          onClose={cerrarImpresion} 
        />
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