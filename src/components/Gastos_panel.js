import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import PapeleraIcon from "@/icons/papelera";
import PrintIcon from "@/icons/print";
import ImprimirVenta from "./ImprimirVenta";

export default function GastosPanel() {
  const [gastos, setGastos] = useState([]); // Estado para almacenar las ventas
  const [ventaImprimir, setVentaImprimir] = useState(null); // Estado para almacenar la venta a imprimir

  // Función para recuperar las ventas
  useEffect(() => {
    const fetchVentas = async () => {
      try {
        // Recuperar las 5 primeras ventas ordenadas por fecha descendente
        const { data, error } = await supabase
          .from("ventas_realizadas")
          .select("id, producto, metodo_pago, precio, Fecha")
          .order("Fecha", { ascending: false })
          .limit(50);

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
          setVentas(gastos.filter((gasto) => gasto.id !== id));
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
    <div className="p-6 text-center lg:w-96 max-h-96 border border-gray-300 rounded-lg shadow-md scrollbar-y">
      <h1 className="text-xl font-semibold mb-2 text-center">Últimos gastos realizados</h1>

      {gastos.length > 0 ? (
        <ul className=" flex flex-col p-4 gap-2">
          {gastos.map((gasto) => (
            <li
              key={gasto.id}
              className="flex justify-between text-xs px-2  last:border-b-0 border-x-0 border-b border-gray-200"
            >
              <div className="flex flex-col w-full text-left">
                <p className="font-semibold text-gray-500">
                  Producto:<span className=" text-gray-800"> {gasto.producto}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Método de Pago:<span className="text-gray-800"> {gasto.metodo_pago}</span>
                </p>
                <p className="font-semibold text-gray-500">
                  Precio:<span className="text-gray-800"> {gasto.precio}</span> €
                </p>
                <p className="font-semibold text-gray-500">
                  Fecha: <span className="text-gray-800">{new Date(gasto.Fecha).toLocaleDateString()}</span>
                </p>
              </div>
              <div className="flex gap-4">
                <button title="Imprimir" onClick={() => imprimirVenta(gasto)}>
                  <PrintIcon className="stroke-red-500 stroke-2 hover:stroke-black fill-white size-6" />
                </button>
                <button onClick={() => borrarVenta(gasto.id)} title="Borrar">
                  <PapeleraIcon className="stroke-red-500 hover:stroke-black size-6" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600">No hay gastos recientes.</p>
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
