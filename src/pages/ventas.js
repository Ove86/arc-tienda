import Layout from "@/components/Layout";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";
import PrintIcon from "@/icons/print";
import PapeleraIcon from "@/icons/papelera";
import PdfIcon from "@/icons/pdf";

export default function Ventas() {
  const [ventas, setVentas] = useState([]); // Estado para las ventas
  const [loading, setLoading] = useState(true); // Estado para mostrar un loader mientras se cargan los datos

  useEffect(() => {
    const fetchVentas = async () => {
      try {
        // Recuperar ventas desde la base de datos, ordenadas por fecha descendente
        const { data, error } = await supabase
          .from("ventas_realizadas")
          .select("id, producto, metodo_pago, precio, Fecha")
          .order("Fecha", { ascending: false });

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

  if (loading) {
    return <p className="text-gray-600 p-6 text-center">Cargando ventas...</p>;
  }

   

  return (
    <Layout title="Ventas">
      <div className="flex lg:flex-row flex-col-reverse justify-between items-center">
        <div className="w-3/4">
          {ventas.length > 0 ? (
            <ul className="flex flex-col p-4">
              <div className="grid grid-cols-11 w-full text-xs p-2 bg-gray-800 text-white font-semibold mb-2 text-center items-center">
                <p className="col-span-2">Producto</p>
                <p className="col-span-2 col-start-3">Método de Pago</p>
                <p className="col-span-2 col-start-5">Precio</p>
                <p className="col-span-2 col-start-7">Fecha</p>
                <p className="col-span-3 col-start-9">Acciones</p>
              </div>
              {ventas.map((venta) => (
                <li
                  key={venta.id}
                  className="grid grid-cols-11 w-full text-xs p-2 first:border-t border-x-0 border-b border-gray-200 text-center items-center"
                >
                  <p className="col-span-2 font-bold text-gray-800">{venta.producto}</p>
                  <p className="col-span-2 col-start-3 font-bold text-gray-800">{venta.metodo_pago}</p>
                  <p className="col-span-2 col-start-5 font-bold text-gray-800">{venta.precio}€</p>
                  <p className="col-span-2 col-start-7 font-bold text-gray-800">
                    {new Date(venta.Fecha).toLocaleDateString()}
                  </p>
                  <div className="col-span-3 flex justify-around items-center">
                    <button onClick={() => window.print()} title="Imprimir">
                      <PrintIcon className="stroke-red-500 stroke-2 hover:stroke-black fill-white size-6" />
                    </button>
                    <button title="Descargar PDF" onClick={() => generarPDF(venta)}>
                      <PdfIcon className="fill-red-500 hover:fill-black size-5" />
                    </button>
                    <button onClick={() => borrarVenta(venta.id)} title="Borrar">
                      <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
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
    </Layout>
  );
}
