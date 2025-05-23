import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function CrearGasto() {
  const [gastos, setGastos] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [formData, setFormData] = useState({
    producto: "",
    metodoPago: "",
    costo: "",
    Fecha: new Date()
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: gastosData } = await supabase
        .from("gastos")
        .select("id, nombre");
  
      if (gastosData) {
        // Ordena los productos por nombre
        gastosData.sort((a, b) => a.nombre.localeCompare(b.nombre));
        setGastos(gastosData);
      }
  
      const { data: metodosPagoData } = await supabase
        .from("metodos_pago")
        .select("id, nombre")
        .in("id", [2, 3]);

  
      setMetodosPago(metodosPagoData || []);
      
    };
  
    fetchData();
  }, []);
  

  // Actualiza los valores del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Manejador del evento submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const { gasto, metodoPago, costo, Fecha } = formData;

    if (!gasto || !metodoPago || !costo || !Fecha) {
      alert("Por favor completa todos los campos.");
      return;
    }

    // Inserción en la tabla ventas_realizadas
    const { error } = await supabase.from("gastos_realizados").insert([
      {
        fecha: new Date(Fecha), // Guarda la fecha
        gasto,
        coste: parseFloat(costo), // Guarda el coste
        metodo_pago: metodoPago,
      },
    ]);

    if (error) {
      console.error("Error al guardar el gasto:", error.message);
      alert("Hubo un error al guardar la información.");
    } else {
      alert("Gasto registrado con éxito.");
      setFormData({ fecha: "", gasto:"", metodoPago: "", costo: "" });
      window.location.reload();
    }
  };

  return (
    <div className="p-6 text-center lg:w-96 border border-gray-300 rounded-lg shadow-md">
      <h1 className="text-xl font-semibold">Crear Gasto</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="gasto" className="text-xs text-gray-800">Producto:</label>
        <select
          name="gasto"
          id="gasto"
          value={formData.gasto}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4 text-sm"
        >
          <option value="" className="text-xs">Selecciona un gasto</option>
          {gastos.map((producto) => (
            <option key={producto.id} value={producto.nombre} className="text-sm">
              {producto.nombre}
            </option>
          ))}
        </select>

        <label htmlFor="fecha" className="text-xs text-gray-800">Fecha:</label>
        <input
          type="date"
          name="Fecha"
          id="fecha"
          value={formData.Fecha instanceof Date ? formData.Fecha.toISOString().split('T')[0] : formData.Fecha}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4 text-sm"
        />

        <label htmlFor="metodoPago" className="text-xs text-gray-800">Método de Pago:</label>
        <select
          name="metodoPago"
          id="metodoPago"
          value={formData.metodoPago}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4 text-sm"
        >
          <option value="" className="text-xs">Selecciona un método de pago</option>
          {metodosPago.map((metodo) => (
            <option key={metodo.id} value={metodo.nombre} className="text-sm">
              {metodo.nombre}
            </option>
          ))}
        </select>

        <label htmlFor="costo" className="text-xs text-gray-800">Importe:</label>
        <input
          type="number"
          name="costo"
          id="costo"
          value={formData.costo}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4 text-sm"
        />

        <button
          type="submit"
          className="mt-4 bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs"
        >
          Crear Gasto
        </button>
      </form>
    </div>
  );
}
