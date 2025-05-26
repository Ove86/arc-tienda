import Layout from "@/components/Layout";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";
import PrintIcon from "@/icons/print";
import PapeleraIcon from "@/icons/papelera";
import PdfIcon from "@/icons/pdf";
import ImprimirVenta from "@/components/ImprimirVenta";

export default function Ventas() {
  const [ventas, setVentas] = useState([]); // Estado para las ventas
  const [loading, setLoading] = useState(true); // Estado para mostrar un loader mientras se cargan los datos
  const [ventaImprimir, setVentaImprimir] = useState(null); // Estado para almacenar la venta a imprimir

  useEffect(() => {
    const fetchVentas = async () => {
      try {
        // Recuperar ventas desde la base de datos, ordenadas por fecha descendente
        const { data, error } = await supabase
          .from("ventas_realizadas")
          .select("id, producto, cantidad, metodo_pago, precio, fecha")
          .order("fecha", { ascending: false });

        if (error) throw error;

        setVentas(data || []); // Asegura que el estado sea un array vacío si no hay datos
      } catch (error) {
        console.error("Error al obtener las ventas:", error.message);
      } finally {
        setLoading(false); // Ocultar el loader al finalizar
      }
    };

    fetchVentas();
  }, []);

  // Función para eliminar una venta
  const borrarVenta = async (id) => {
    if (confirm("¿Seguro que quieres borrar esta venta?")) {
      try {
        const { error } = await supabase.from("ventas_realizadas").delete().eq("id", id);

        if (error) throw error;

        // Actualizar las ventas eliminando la venta borrada
        setVentas((prevVentas) => prevVentas.filter((venta) => venta.id !== id));
        alert("Venta eliminada con éxito.");
      } catch (error) {
        console.error("Error al borrar la venta:", error.message);
        alert("Error al intentar borrar la venta.");
      }
    }
  };

  // Función para imprimir una venta
  const imprimirVenta = (venta) => {
    setVentaImprimir(venta); // Guardar la venta a imprimir
  };
  const cerrarImpresion = () => {
    setVentaImprimir(null); // Limpiar la venta a imprimir
  }


  if (loading) {
    return <p className="text-gray-600 p-6 text-center">Cargando ventas...</p>;
  }

   

  return (
    <Layout title="Ventas">
      <div className="flex lg:flex-row flex-col-reverse justify-between items-start">
        <div className="w-3/4">
          {ventas.length > 0 ? (
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">Producto</th>
                <th scope="col" className="px-6 py-3">Cantidad</th>
                <th scope="col" className="px-6 py-3">Método de Pago</th>
                <th scope="col" className="px-6 py-3">Precio</th>
                <th scope="col" className="px-6 py-3">Fecha</th>
                <th scope="col" className="px-6 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((venta) => (
                <tr key={venta.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{venta.producto}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{venta.cantidad}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{venta.metodo_pago}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{venta.precio} €</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    {new Date(venta.fecha).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 flex justify-around">
                    <button onClick={()=>imprimirVenta(venta)} title="Imprimir">
                      <PrintIcon className="stroke-red-500 stroke-2 hover:stroke-black fill-white size-6" />
                    </button>
                    <button title="Descargar PDF" onClick={() => generarPDF(venta)}>
                      <PdfIcon className="fill-red-500 hover:fill-black size-5" />
                    </button>
                    <button onClick={() => borrarVenta(venta.id)} title="Borrar">
                      <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          ) : (
            <p className="text-gray-600 p-6 text-center">No hay ventas recientes.</p>
          )}
        </div>
        <div className="w-1/4 sticky" id="filtros">
          <form className="flex flex-col py-4 px-6">
            <label htmlFor="fecha" className="text-xs text-gray-600">Fecha:</label>
            <select id="fecha" name="fecha" className="mb-4 border border-gray-300 rounded p-2">
              <option value="vieja">De más vieja a más nueva</option>
              <option value="nueva">De más nueva a más vieja</option>
            </select>
            <label htmlFor="producto" className="text-xs text-gray-600">Producto:</label>
            <select id="producto" name="producto" className="mb-4 border border-gray-300 rounded p-2">
              <option value="AZ">De la A a la Z</option>
              <option value="ZA">De la Z a la A</option>
            </select>
            <label htmlFor="metodoPago" className="text-xs text-gray-600">Metodo de pago:</label>
            <select id="metodoPago" name="metodoPago" className="mb-4 border border-gray-300 rounded p-2">
              <option value="tarjeta">Tarjeta de crédito</option>
              <option value="efectivo">Efectivo</option>
              <option value="tranferencia">Tranferencia / Bizum Sergio</option>
            </select>
            <label htmlFor="precio" className="text-xs text-gray-600">Precio:</label>
            <select id="precio" name="precio" className="border border-gray-300 rounded p-2">
              <option value="menor100">Menor o igual a 100</option>
              <option value="menor400">Menor o igual de 400</option>
              <option value="mayor400">Mayor de 400</option>
            </select>
          </form>
        </div>
      </div>
      {/* Mostrar el componente de impresión cuando haya una venta seleccionada */}
            {ventaImprimir && (
              <ImprimirVenta 
                venta={ventaImprimir} 
                onClose={cerrarImpresion} 
              />
            )}
    </Layout>
  );
}
