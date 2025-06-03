import Layout from "@/components/Layout";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";
import PrintIcon from "@/icons/print";
import UpDownArrowIcon from "@/icons/flechas";
import PapeleraIcon from "@/icons/papelera";
import ImprimirVenta from "@/components/ImprimirVenta";

export default function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [ventasOriginales, setVentasOriginales] = useState([]); // Para guardar los datos originales
  const [loading, setLoading] = useState(true);
  const [ventaImprimir, setVentaImprimir] = useState(null);
  const [filtros, setFiltros] = useState({
    fecha: "nueva",
    producto: "AZ",
    metodoPago: "todos",
    precio: "todos",
    mes: "todos"
  });

  useEffect(() => {
    const fetchVentas = async () => {
      try {
        const { data, error } = await supabase
          .from("ventas_realizadas")
          .select("id, producto, cantidad, metodo_pago, precio, fecha")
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

    // Filtro por método de pago
    if (filtros.metodoPago !== "todos") {
      ventasFiltradas = ventasFiltradas.filter(venta => {
        if (filtros.metodoPago === "tarjeta") return venta.metodo_pago === "Tarjeta";
        if (filtros.metodoPago === "efectivo") return venta.metodo_pago === "Efectivo";
        if (filtros.metodoPago === "transferencia") return venta.metodo_pago === "Transferencia";
        return true;
      });
    }

    // Filtro por precio
    if (filtros.precio !== "todos") {
      ventasFiltradas = ventasFiltradas.filter(venta => {
        const precio = parseFloat(venta.precio);
        if (filtros.precio === "menor100") return precio <= 100;
        if (filtros.precio === "menor400") return precio <= 400;
        if (filtros.precio === "mayor400") return precio > 400;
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

      // Orden por producto
      if (filtros.producto === "AZ") {
        return a.producto.localeCompare(b.producto);
      } else if (filtros.producto === "ZA") {
        return b.producto.localeCompare(a.producto);
      }

      return 0;
    });

    setVentas(ventasFiltradas);
  }, [filtros, ventasOriginales]);

  const borrarVenta = async (id) => {
    if (confirm("¿Seguro que quieres borrar esta venta?")) {
      try {
        const { error } = await supabase.from("ventas_realizadas").delete().eq("id", id);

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

  const cerrarImpresion = () => {
    setVentaImprimir(null);
  };


  if (loading) {
    return <p className="text-gray-600 p-6 text-center">Cargando ventas...</p>;
  }

  // Obtener meses disponibles para el filtro
  const mesesDisponibles = [...new Set(ventasOriginales.map(venta => 
    new Date(venta.fecha).getMonth()
  ))].sort();

  const nombresMeses = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];



  return (
    <Layout title="Ventas">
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
                    <th scope="col" className="px-6 py-3">Precio</th>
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
                      <td className="px-4 py-2 font-medium text-gray-900">{venta.producto}</td>
                      <td className="px-4 py-2 font-medium text-gray-900">{venta.cantidad}</td>
                      <td className="px-4 py-2 font-medium text-gray-900">{venta.metodo_pago}</td>
                      <td className="px-4 py-2 font-medium text-gray-900">{venta.precio} €</td>
                      <td className="px-4 py-2 font-medium text-gray-900">
                        {new Date(venta.fecha).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 flex justify-start gap-2">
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
                      <span className="font-bold text-gray-900">{venta.producto}</span>
                      <span className="text-xs text-gray-500">{new Date(venta.fecha).toLocaleDateString()}</span>
                    </div>
                    <div className="text-sm text-gray-700 mb-1">
                      <span className="font-semibold">Cantidad:</span> {venta.cantidad}
                    </div>
                    <div className="text-sm text-gray-700 mb-1">
                      <span className="font-semibold">Método de Pago:</span> {venta.metodo_pago}
                    </div>
                    <div className="text-sm text-gray-700 mb-2">
                      <span className="font-semibold">Precio:</span> {venta.precio} €
                    </div>
                    <div className="flex gap-2">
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
      {ventaImprimir && (
        <ImprimirVenta 
          venta={ventaImprimir} 
          onClose={cerrarImpresion} 
        />
      )}
    </Layout>
  );
}