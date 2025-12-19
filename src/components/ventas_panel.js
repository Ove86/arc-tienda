import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import PapeleraIcon from "@/icons/papelera";
import PrintIcon from "@/icons/print";
import ImprimirVenta from "./ImprimirVenta";

export default function VentasPanel() {
  const [ventas, setVentas] = useState([]); // Estado para almacenar las ventas
  const [ventaImprimir, setVentaImprimir] = useState(null); // Estado para almacenar la venta a imprimir

  // Función para recuperar las ventas
  useEffect(() => {
    const fetchVentas = async () => {
      try {
        // Recuperar las 5 primeras ventas ordenadas por fecha descendente
        const { data, error } = await supabase
          .from("VENTAS_REALIZADAS")
          .select("id, nombre_producto, cantidad, forma_pago, importe, fecha")
          .order("fecha", { ascending: false })
          .limit(4);

        if (error) {
          console.error("Error al obtener las ventas:", error.message);
        } else {
          setVentas(data); // Guardar los datos de las ventas
        }
      } catch (error) {
        console.error("Error inesperado:", error.message);
      }
    };

    fetchVentas();
  }, []);

  // Función para eliminar una venta
  const borrarVenta = async (id) => {
    const confirmar = confirm("¿Seguro que quieres borrar esta venta?");

    if (confirmar) {
            try {
        const { error } = await supabase
          .from("ventas_realizadas")
          .delete()
          .eq("id", id);
  
        if (error) {
          console.error("Error al borrar la venta:", error.message);
        } else {
          // Actualizar el estado para reflejar los cambios
          setVentas(ventas.filter((venta) => venta.id !== id));
        }
      } catch (error) {
        console.error("Error inesperado al borrar la venta:", error.message);
      }
    }else{
      return
    }
  }

  // Función para imprimir una venta
  const imprimirVenta = (venta) => {
    setVentaImprimir(venta); // Guardar la venta a imprimir
  };
  const cerrarImpresion = () => {
    setVentaImprimir(null); // Limpiar la venta a imprimir
  }

  
  return (
    <div className="p-6 text-center lg:w-96 border border-gray-300 rounded-lg shadow-md">
      <h1 className="text-xl font-semibold mb-2 text-center">Últimas ventas realizadas</h1>

      {ventas.length > 0 ? (
        <ul className=" flex flex-col p-4 gap-2">
          {ventas.map((venta) => (
            <li
              key={venta.id}
              className="flex justify-between text-xs px-2  last:border-b-0 border-x-0 border-b border-gray-200"
            >
              <div className="flex flex-col w-full text-left">
                <p className="font-semibold text-gray-500">
                  Producto:<span className=" text-gray-800"> {venta.nombre_producto}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Cantidad:<span className="text-gray-800"> {venta.cantidad}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Método de Pago:<span className="text-gray-800"> {venta.forma_pago}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Importe:<span className="text-gray-800"> {venta.importe}</span> €
                </p>
                <p className="font-semibold text-gray-500">
                  Fecha: <span className="text-gray-800">{new Date(venta.fecha).toLocaleDateString()}</span>
                </p>
              </div>
              <div className="flex gap-4">
                <button title="Imprimir" onClick={() => imprimirVenta(venta)}>
                  <PrintIcon className="stroke-red-500 stroke-2 hover:stroke-black fill-white size-6" />
                </button>
                <button onClick={() => borrarVenta(venta.id)} title="Borrar">
                  <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600">No hay ventas recientes.</p>
      )}
      {/* Mostrar el componente de impresión cuando haya una venta seleccionada */}
      {ventaImprimir && (
        <ImprimirVenta 
          venta={ventaImprimir} 
          onClose={cerrarImpresion} 
        />
      )}
    </div>
  );
}
