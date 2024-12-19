import  "@/styles/globals.css";
import { supabase } from '../lib/supabaseClient';
import { useState } from 'react';
import { useRouter } from 'next/router';
import Image from "next/image";

export default function Header() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  const handleLogout = async () => {
      await supabase.auth.signOut();
      setUser(null); // Limpia el usuario del estado
      router.push('/');
    };


  return (
    <div className="flex justify-around h-20 bg-white border-b shadow-md w-full items-center p-4 gap-4 sticky top-0">
      <Image src="/logo.svg" alt="Logo" width={100} height={100} className="h-10" />
      <ul className="flex gap-4">
        <li>
          <a href="/mainPanel" className="bg-red-500 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded text-xs text-center m-auto">Crear Ticket</a>
        </li>
        <li>
          <a href="/ventas" className="bg-red-500 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded text-xs text-center m-auto">Ventas</a>
        </li>
        <li>
          <a href="/gastos" className="bg-red-500 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded text-xs text-center m-auto">Gastos</a>
        </li>
        <li>
          <a href="/mensual" className="bg-red-500 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded text-xs text-center m-auto">Resumen mensual</a>
        </li>
        <li>
          <a href="/anual" className="bg-red-500 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded text-xs text-center m-auto">Resumen anual</a>
        </li>
        <li>
          <a href="/facturas" className="bg-red-500 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded text-xs text-center m-auto">Facturas</a>
        </li>
      </ul>
      <button type="button" className="bg-gray-800 hover:bg-black text-white font-semibold py-2 px-4 rounded text-xs" onClick={handleLogout}>Cerrar Sesión</button>
    </div>
  )
}
