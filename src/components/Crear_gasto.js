import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function CrearGasto() {
  const [gastos, setGastos] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [formData, setFormData] = useState({
    nombre_gasto: "",
    forma_pago: "Transferencia",
    importe: "",
    fecha: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: gastosData } = await supabase
        .from("GASTOS")
        .select("nombre")
        .order("nombre");

      setGastos(gastosData || []);

      const { data: metodosPagoData } = await supabase
        .from("FORMAS_PAGO")
        .select("tipo_pago");
        

      setMetodosPago(metodosPagoData || []);
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { nombre_gasto, forma_pago, importe, fecha } = formData;

    if (!nombre_gasto || !forma_pago || !importe) {
      alert("Completa todos los campos");
      return;
    }

    const { error } = await supabase
      .from("GASTOS_REALIZADOS")
      .insert([
        {
          nombre_gasto,
          forma_pago,
          importe: parseFloat(importe),
          fecha,
        },
      ]);

    if (error) {
      console.error(error);
      alert("Error al guardar el gasto");
    } else {
      alert("Gasto registrado correctamente");
      setFormData({
        nombre_gasto: "",
        forma_pago: "",
        importe: "",
        fecha: new Date().toISOString().split("T")[0],
      });
    }
  };

  return (
    <div className="p-6 lg:w-96 border border-gray-300 rounded-lg shadow-md">
      <h1 className="text-xl font-semibold text-center mb-2">Crear Gasto</h1>

      <form onSubmit={handleSubmit}>
        <label className="text-xs">Gasto:</label>
        <select
          name="nombre_gasto"
          value={formData.nombre_gasto}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4 text-sm"
        >
          <option value="">Selecciona un gasto</option>
          {gastos.map((g) => (
            <option key={g.nombre} value={g.nombre}>
              {g.nombre}
            </option>
          ))}
        </select>

        <label className="text-xs">Fecha:</label>
        <input
          type="date"
          name="fecha"
          value={formData.fecha}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4 text-sm"
        />

        <label className="text-xs">Método de Pago:</label>
        <select
          name="forma_pago"
          value={formData.forma_pago}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4 text-sm"
        >
          <option value="">Selecciona un método</option>
          {metodosPago.map((p) => (
            <option key={p.tipo_pago} value={p.tipo_pago}>
              {p.tipo_pago}
            </option>
          ))}
        </select>

        <label className="text-xs">Importe:</label>
        <input
          type="number"
          name="importe"
          value={formData.importe}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-4 text-sm"
        />

        <button className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs">
          Crear Gasto
        </button>
      </form>
    </div>
  );
}
