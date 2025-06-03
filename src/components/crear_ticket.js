import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function CrearTicket() {
  const [productos, setProductos] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [formData, setFormData] = useState({
    producto: "",
    metodoPago: "",
    costo: "",
    cantidad: 1,
    fecha: new Date()
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: productosData } = await supabase
        .from("productos")
        .select("id, nombre");
  
      if (productosData) {
        // Ordena los productos por nombre
        productosData.sort((a, b) => a.nombre.localeCompare(b.nombre));
        setProductos(productosData);
      }
  
      const { data: metodosPagoData } = await supabase
        .from("metodos_pago")
        .select("id, nombre");

        if (metodosPagoData) {
          // Ordena los productos por nombre
          metodosPagoData.sort((a, b) => a.nombre.localeCompare(b.nombre));
          setMetodosPago(metodosPagoData);
        }
  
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

    const { producto, fecha, metodoPago, cantidad, costo } = formData;

    if (!producto || !metodoPago || !costo || !cantidad) {
      alert("Por favor completa todos los campos.");
      return;
    }

    // Inserción en la tabla ventas_realizadas
    const { error } = await supabase.from("ventas_realizadas").insert([
      {
        producto,
        metodo_pago: metodoPago,
        precio: parseFloat(costo), // Guarda la referencia del usuario
        cantidad: parseInt(cantidad, 10), // Convierte a entero
        fecha: new Date(fecha), // Guarda la fecha actual
      },
    ]);

    if (error) {
      console.error("Error al guardar la venta:", error.message);
      alert("Hubo un error al guardar la información.");
    } else {
      alert("Venta registrada con éxito.");
      setFormData({ producto: "", metodoPago: "", cantidad: 1,costo: "" });
      window.location.reload();
    }
  };

  return (
    <div className="p-6 text-center lg:w-96 border border-gray-300 rounded-lg shadow-md">
      <h1 className="text-xl font-semibold">Crear Ticket</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="producto" className="text-xs text-gray-800">Producto:</label>
        <select
          name="producto"
          id="producto"
          value={formData.producto}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4"
        >
          <option value="">Selecciona un producto</option>
          {productos.map((producto) => (
            <option key={producto.id} value={producto.nombre}>
              {producto.nombre}
            </option>
          ))}
        </select>

        <label htmlFor="fecha" className="text-xs text-gray-800">Fecha:</label>
        <input
          name="fecha"
          type="date"
          id="fecha"
          value={formData.fecha instanceof Date ? formData.fecha.toISOString().split('T')[0] : formData.fecha}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4"
        />

        <label htmlFor="metodoPago" className="text-xs text-gray-800">Método de Pago:</label>
        <select
          name="metodoPago"
          id="metodoPago"
          value={formData.metodoPago}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4"
        >
          <option value="">Selecciona un método de pago</option>
          {metodosPago.map((metodo) => (
            <option key={metodo.id} value={metodo.nombre}>
              {metodo.nombre}
            </option>
          ))}
        </select>

        <label htmlFor="cantidad" className="text-xs text-gray-800">Cantidad:</label>
        <input
          type="number"
          name="cantidad"
          id="cantidad"
          value={formData.cantidad}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4"
          min="1"
        />

        <label htmlFor="costo" className="text-xs text-gray-800">Coste:</label>
        <input
          type="number"
          name="costo"
          id="costo"
          value={formData.costo}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4"
        />

        <button
          type="submit"
          className="mt-4 bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs"
        >
          Crear Ticket
        </button>
      </form>
    </div>
  );
}
