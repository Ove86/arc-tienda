import { supabase } from "../lib/supabaseClient";
import { useEffect, useState } from "react";
import PrintIcon from "../icons/print";
import UpDownArrowIcon from "../icons/flechas";
import PapeleraIcon from "../icons/papelera";
import EditIcon from "../icons/edit";
import ImprimirVenta from "../components/ImprimirVenta";

export default function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [ventasOriginales, setVentasOriginales] = useState([]); // Para guardar los datos originales
  const [loading, setLoading] = useState(true);
  const [ventaImprimir, setVentaImprimir] = useState(null);
  const [filtros, setFiltros] = useState({
    fecha: "nueva",
    producto: "AZ",
    metodoPago: "todos",
    importe: "todos",
    mes: (new Date().getMonth()).toString()
  });

  useEffect(() => {
    const fetchVentas = async () => {
      try {
        const { data, error } = await supabase
          .from("VENTAS_REALIZADAS")
          .select("id, nombre_producto, cantidad, forma_pago, importe, fecha")
          .order("fecha", { ascending: false });

        if (error) throw error;

        setVentas(data || []);
        setVentasOriginales(data || []);
      } catch (error) {
        console.error("Error al obtener las ventas:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVentas();
  }, []);

  // Función para aplicar los filtros
  useEffect(() => {
    if (ventasOriginales.length === 0) return;

    let ventasFiltradas = [...ventasOriginales];

    // Filtro por mes
    if (filtros.mes !== "todos") {
      const mesSeleccionado = parseInt(filtros.mes);
      ventasFiltradas = ventasFiltradas.filter(venta => {
        const fecha = new Date(venta.fecha);
        return fecha.getMonth() === mesSeleccionado;
      });
    }

    // Filtro por método de pago (usar forma_pago)
    if (filtros.metodoPago !== "todos") {
      ventasFiltradas = ventasFiltradas.filter(venta => {
        const metodo = (venta.forma_pago || '').toLowerCase();
        if (filtros.metodoPago === "tarjeta") return metodo === "tarjeta";
        if (filtros.metodoPago === "efectivo") return metodo === "efectivo";
        if (filtros.metodoPago === "transferencia") return metodo === "transferencia";
        return true;
      });
    }

    // Filtro por precio
    if (filtros.importe !== "todos") {
      ventasFiltradas = ventasFiltradas.filter(venta => {
        const precio = parseFloat(venta.importe);
        if (filtros.importe === "menor100") return precio <= 100;
        if (filtros.importe === "menor400") return precio <= 400;
        if (filtros.importe === "mayor400") return precio > 400;
        return true;
      });
    }

    // Ordenación
    ventasFiltradas.sort((a, b) => {
      // Orden por fecha
      if (filtros.fecha === "vieja") {
        return new Date(a.fecha) - new Date(b.fecha);
      } else if (filtros.fecha === "nueva") {
        return new Date(b.fecha) - new Date(a.fecha);
      }

      // Orden por producto (usar nombre_producto)
      if (filtros.producto === "AZ") {
        return (a.nombre_producto || '').localeCompare(b.nombre_producto || '');
      } else if (filtros.producto === "ZA") {
        return (b.nombre_producto || '').localeCompare(a.nombre_producto || '');
      }

      return 0;
    });

    setVentas(ventasFiltradas);
  }, [filtros, ventasOriginales]);

  const borrarVenta = async (id) => {
    if (confirm("¿Seguro que quieres borrar esta venta?")) {
      try {
        const { error } = await supabase.from("VENTAS_REALIZADAS").delete().eq("id", id);

        if (error) throw error;

        setVentasOriginales(prev => prev.filter(venta => venta.id !== id));
        alert("Venta eliminada con éxito.");
      } catch (error) {
        console.error("Error al borrar la venta:", error.message);
        alert("Error al intentar borrar la venta.");
      }
    }
  };

  const imprimirVenta = (venta) => {
    setVentaImprimir(venta);
  };

  const cerrarImresion = () => {
    setVentaImprimir(null);
  };

  // Edición de ventas
  const [editingVenta, setEditingVenta] = useState(null);
  const editarVenta = (venta) => {
    setEditingVenta({ ...venta });
  };

  const cerrarEdicion = () => setEditingVenta(null);

  const actualizarVenta = async () => {
    if (!editingVenta) return;
    try {
      const { id, nombre_producto, cantidad, forma_pago, importe, fecha } = editingVenta;
      const { error } = await supabase
        .from('VENTAS_REALIZADAS')
        .update({ nombre_producto, cantidad: Number(cantidad) || 0, forma_pago, importe: Number(importe) || 0, fecha })
        .eq('id', id);
      if (error) throw error;
      // actualizar local state
      setVentasOriginales(prev => prev.map(v => v.id === id ? { ...v, nombre_producto, cantidad: Number(cantidad) || 0, forma_pago, importe: Number(importe) || 0, fecha } : v));
      setVentas(prev => prev.map(v => v.id === id ? { ...v, nombre_producto, cantidad: Number(cantidad) || 0, forma_pago, importe: Number(importe) || 0, fecha } : v));
      setEditingVenta(null);
      alert('Venta actualizada');
    } catch (err) {
      console.error('Error al actualizar la venta:', err.message);
      alert('Error al actualizar la venta');
    }
  };

  if (loading) {
    return <p className="text-gray-600 p-6 text-center">Cargando ventas...</p>;
  }

  // Mostrar todos los meses para separar por mes del año
  const mesesDisponibles = Array.from({ length: 12 }, (_, i) => i);

  const nombresMeses = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];



  return (
    <>
      <div className="flex justify-start max-md:overflow-x-scroll lg:justify-center gap-4 my-6 mx-auto text-xs px-4">
        { mesesDisponibles.map(mes => (
          <div key={`mes-group-${mes}`} className="flex gap-2">
            <button
              key={mes}
              onClick={() => setFiltros(prev => ({ ...prev, mes: mes.toString() }))}
              className={`px-4 py-2 rounded ${filtros.mes === mes.toString() ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-800'}`}
              title={`Filtrar por ${nombresMeses[mes]}`}
            >
              {nombresMeses[mes]}
            </button>
          </div>
        )) }
            <button
              key="todos"
              onClick={() => setFiltros(prev => ({ ...prev, mes: "todos" }))}
              className={`px-4 py-2 rounded ${filtros.mes === "todos" ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-800'}`}
              title="Mostrar todos los meses"
            >
              Todos
            </button>  
      </div>
      <div className="flex lg:flex-row flex-col-reverse justify-between items-start">
        <div className="w-full px-2 md:px-6 max-w-6xl mx-auto">
          {ventas.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left text-gray-500 hidden sm:table">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3">Producto</th>
                    <th scope="col" className="px-6 py-3">Cantidad</th>
                    <th scope="col" className="px-6 py-3">Método de Pago</th>
                    <th scope="col" className="px-6 py-3">Importe</th>
                    <th scope="col" className="px-6 py-3">Fecha
                      <button
                        onClick={() => setFiltros(prev => ({ ...prev, fecha: prev.fecha === "nueva" ? "vieja" : "nueva" }))}
                        className="ml-2 hover:stroke-red-500 stroke-gray-500"
                        title={`Ordenar por fecha ${filtros.fecha === "nueva" ? "de más nueva a más vieja" : "de más vieja a más nueva"}`}
                      >
                        <UpDownArrowIcon className="size-4 inline-block" />
                      </button>
                    </th>
                    <th scope="col" className="px-6 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {ventas.map((venta) => (
                    <tr key={venta.id} className="bg-white border-b">
                      <td className="px-4 py-2 font-medium text-gray-900">{venta.nombre_producto}</td>
                      <td className="px-4 py-2 font-medium text-gray-900">{venta.cantidad}</td>
                      <td className="px-4 py-2 font-medium text-gray-900">{venta.forma_pago}</td>
                      <td className="px-4 py-2 font-medium text-gray-900">{venta.importe} €</td>
                      <td className="px-4 py-2 font-medium text-gray-900">
                        {new Date(venta.fecha).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 flex justify-start gap-2">
                        <button onClick={() => editarVenta(venta)} title="Editar">
                          <EditIcon className="fill-white stroke-red-500 hover:stroke-black size-6" />
                        </button>
                        <button onClick={() => imprimirVenta(venta)} title="Imprimir">
                          <PrintIcon className="stroke-red-500 stroke-2 hover:stroke-black fill-white size-6" />
                        </button>
                        <button onClick={() => borrarVenta(venta.id)} title="Borrar">
                          <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Mobile cards */}
              <div className="sm:hidden flex flex-col gap-4">
                {ventas.map((venta) => (
                  <div key={venta.id} className="bg-white rounded shadow p-4 border">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-gray-900">{venta.nombre_producto}</span>
                      <span className="text-xs text-gray-500">{new Date(venta.fecha).toLocaleDateString()}</span>
                    </div>
                    <div className="text-sm text-gray-700 mb-1">
                      <span className="font-semibold">Cantidad:</span> {venta.cantidad}
                    </div>
                    <div className="text-sm text-gray-700 mb-1">
                      <span className="font-semibold">Método de Pago:</span> {venta.metodo_pago}
                    </div>
                    <div className="text-sm text-gray-700 mb-2">
                      <span className="font-semibold">Importe:</span> {venta.importe} €
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => editarVenta(venta)} title="Editar">
                        <EditIcon className="stroke-red-500 hover:stroke-black size-6" />
                      </button>
                      <button onClick={() => imprimirVenta(venta)} title="Imprimir">
                        <PrintIcon className="stroke-red-500 stroke-2 hover:stroke-black fill-white size-6" />
                      </button>
                      <button onClick={() => borrarVenta(venta.id)} title="Borrar">
                        <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-gray-600 p-6 text-center">
              {ventasOriginales.length === 0 ? "No hay ventas recientes." : "No hay ventas que coincidan con los filtros."}
            </p>
          )}
        </div>

      </div>
      {editingVenta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">Editar venta</h3>
            <label className="block mb-2 text-sm">Producto</label>
            <input value={editingVenta.nombre_producto} onChange={(e)=>setEditingVenta(prev=>({...prev,nombre_producto:e.target.value}))} className="w-full border px-3 py-2 rounded mb-3" />
            <label className="block mb-2 text-sm">Cantidad</label>
            <input type="number" value={editingVenta.cantidad} onChange={(e)=>setEditingVenta(prev=>({...prev,cantidad:Number(e.target.value)}))} className="w-full border px-3 py-2 rounded mb-3" />
            <label className="block mb-2 text-sm">Método de pago</label>
            <input value={editingVenta.forma_pago} onChange={(e)=>setEditingVenta(prev=>({...prev,forma_pago:e.target.value}))} className="w-full border px-3 py-2 rounded mb-3" />
            <label className="block mb-2 text-sm">Importe</label>
            <input type="number" step="0.01" value={editingVenta.importe} onChange={(e)=>setEditingVenta(prev=>({...prev,importe:Number(e.target.value)}))} className="w-full border px-3 py-2 rounded mb-3" />
            <label className="block mb-2 text-sm">Fecha</label>
            <input
              type="date"
              value={editingVenta && editingVenta.fecha ? new Date(editingVenta.fecha).toISOString().slice(0,10) : ''}
              onChange={(e) => setEditingVenta(prev => ({ ...prev, fecha: new Date(e.target.value + 'T00:00:00').toISOString() }))}
              className="w-full border px-3 py-2 rounded mb-3"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={cerrarEdicion} className="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
              <button onClick={actualizarVenta} className="px-4 py-2 bg-red-500 text-white rounded">Guardar</button>
            </div>
          </div>
        </div>
      )}

      {ventaImprimir && (
        <ImprimirVenta 
          venta={ventaImprimir} 
          onClose={cerrarImpresion} 
        />
      )}
    </>
  );
}

Ventas.requireAuth = true