import Header from "@/components/Header";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';

export default function MainPanel() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        // Redirigir a la página de inicio si no hay sesión
        router.push('/');
      } else {
        // Guardar la información del usuario si está autenticado
        setUser(session.user);
      }
    };

    checkUser();
  }, []);
  
  return (
    <>
    <Header />
    <div className="grid grid-cols-3 grid-rows-3 gap-6">
      <div className="row-span-3 p-6 text-center">
        <h1 className="text-xl font-semibold">Crear Ticket</h1>
        <form>
          <label for="producto" className="text-xs text-gray-800">Producto:</label>
          <select name="producto" id="producto" className="w-full p-2 border rounded mb-4">
            <option value="Arreglos">Arreglo</option>
            <option value="CazVaquera">Cazadora Vaquera</option>
            <option value="CazCordura">Cazadora Cordura</option>
            <option value="Guantes">Guantes</option>
            <option value="Monos">Monos</option>
            <option value="PantVaquero">Pantalón Vaquero</option>
            <option value="PantCordura">Pantalón Cordura</option>
            <option value="Sotomono">Sotomono</option>
            <option value="Varios">Otro</option>
          </select>

          <label for="Pago" className="text-xs text-gray-800">Cantidad:</label>
          <select name="Pago" id="Pago" className="w-full p-2 border rounded mb-4">
            <option value="Tarjeta">Tarjeta de crédito</option>
            <option value="Contado">Contado</option>
          </select>

          <label for="costo" className="text-xs text-gray-800">Coste:</label>
          <input type="number" name="costo" id="costo" className="w-full p-2 border rounded mb-4" />

          <button type="submit" className="mt-4 bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs">Crear Ticket</button>
        </form>
      </div>
      <div className="row-span-3 bg-slate-200 p-6 text-center">
        <h1 className="text-xl font-semibold">Últimas ventas realizadas</h1>
      </div>
      <div className="">Gastos</div>
      <div className="col-start-3">Mensual</div>
      <div className="col-start-3">Anual</div>
    </div>
    </>
  )
}
