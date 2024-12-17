import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";

export default function VentasPanel() {
  const [ventas, setVentas] = useState([]); // Estado para almacenar las ventas
  const router = useRouter();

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

  return (
    <div className="row-span-3 bg-gray-100 p-6 ">
      <h1 className="text-xl font-semibold mb-2 text-center">Últimas ventas realizadas</h1>

      {ventas.length > 0 ? (
        <ul className="p-4">
          {ventas.map((venta) => (
            <li
              key={venta.id}
              className="flex flex-col p-2 mb-2 gap-2 bg-red-200 text-xs rounded-lg shadow"
            >
              <p className="font-bold text-gray-600">Producto:<span className=" text-gray-800"> {venta.producto}</span></p>
              <p className="font-bold text-gray-600">Método de Pago:<span className="text-gray-800"> {venta.metodo_pago}</span></p>
              <p className="font-bold text-gray-600">Precio:<span className="text-gray-800"> {venta.precio}</span> €</p>
              <p className="font-bold text-gray-600">Fecha: <span className="text-gray-800">{new Date(venta.Fecha).toLocaleDateString()}</span></p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600">No hay ventas recientes.</p>
      )}
    </div>
  );
}
