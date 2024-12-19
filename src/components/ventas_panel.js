import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import PapeleraIcon from "@/icons/papelera";
import PrintIcon from "@/icons/print";

export default function VentasPanel() {
  const [ventas, setVentas] = useState([]); // Estado para almacenar las ventas

  // Función para recuperar las ventas
  useEffect(() => {
    const fetchVentas = async () => {
      try {
        // Recuperar las 5 primeras ventas ordenadas por fecha descendente
        const { data, error } = await supabase
          .from("ventas_realizadas")
          .select("id, producto, metodo_pago, precio, Fecha")
          .order("Fecha", { ascending: false })
          .limit(5);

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

  return (
    <div className="row-span-3 bg-gray-100 p-6 ">
      <h1 className="text-xl font-semibold mb-2 text-center">Últimas ventas realizadas</h1>

      {ventas.length > 0 ? (
        <ul className=" flex flex-col p-4 gap-2">
          {ventas.map((venta) => (
            <li
              key={venta.id}
              className="flex justify-between gap-2 bg-white border border-gray-200 text-xs rounded-lg shadow p-2"
            >
              <div className="flex flex-col w-full">
                <p className="font-bold text-gray-600">
                  Producto:<span className=" text-gray-800"> {venta.producto}</span>
                </p>
                <p className="font-bold text-gray-600">
                  Método de Pago:<span className="text-gray-800"> {venta.metodo_pago}</span>
                </p>
                <p className="font-bold text-gray-600">
                  Precio:<span className="text-gray-800"> {venta.precio}</span> €
                </p>
                <p className="font-bold text-gray-600">
                  Fecha: <span className="text-gray-800">{new Date(venta.Fecha).toLocaleDateString()}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => window.print()} title="Imprimir">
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
    </div>
  );
}
