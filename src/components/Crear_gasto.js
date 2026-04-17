import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function CrearGasto({ onGastoCreado }) {
  const [gastos, setGastos] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [formData, setFormData] = useState({
    nombre_gasto: "",
    forma_pago: "Transferencia",
    importe: "",
    fecha: new Date().toISOString().split("T")[0],
  });
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [mensajeTipo, setMensajeTipo] = useState("");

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
      setMensaje("Completa todos los campos");
      setMensajeTipo("error");
      setTimeout(() => setMensaje(null), 3000);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("GASTOS_REALIZADOS")
        .insert([
          {
            nombre_gasto,
            forma_pago,
            importe: parseFloat(importe),
            fecha,
          },
        ])
        .select();

      if (error) {
        console.error(error);
        setMensaje("Error al guardar el gasto");
        setMensajeTipo("error");
      } else {
        const nuevo = data && data[0] ? data[0] : null;
        setMensaje("Gasto registrado correctamente");
        setMensajeTipo("success");
        setFormData({
          nombre_gasto: "",
          forma_pago: "Transferencia",
          importe: "",
          fecha: new Date().toISOString().split("T")[0],
        });
        if (onGastoCreado) {
          try {
            onGastoCreado(nuevo);
          } catch {
            await onGastoCreado();
          }
        }
      }
    } catch (err) {
      console.error(err);
      setMensaje("Error al guardar el gasto");
      setMensajeTipo("error");
    } finally {
      setLoading(false);
      setTimeout(() => setMensaje(null), 2000);
    }
  };

  return (
    <div className="p-6 lg:w-96 border border-gray-200 rounded-xl shadow-lg bg-white hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center gap-3 mb-4 justify-center">
        <div className="w-8 h-0.5 bg-gradient-to-r from-transparent to-red-500"></div>
        <h1 className="text-xl font-bold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
            Crear Gasto
        </h1>
        <div className="w-8 h-0.5 bg-gradient-to-l from-transparent to-red-500"></div>
      </div>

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

        <div className="flex items-center gap-3">
          {mensaje && (
            <p className={`text-sm ${mensajeTipo === 'success' ? 'text-green-600' : 'text-red-600'}`}>
              {mensaje}
            </p>
          )}
          <button
            disabled={loading}
            className={`bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Guardando...
              </span>
            ) : (
              'Crear Gasto'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
