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
    <div className="flex justify-around h-20 bg-white border-b shadow-md w-full items-center px-12 py-4">
      <Image src="/logo.svg" alt="Logo" width={100} height={100} className="h-10" />
      <a href="/crear-tickets" className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs">Crear Ticket</a>
      <a href="/ventas" className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs">Ventas</a>
      <a href="/gastos" className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs">Gastos</a>
      <a href="/mensual" className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs">Resumen mensual</a>
      <a href="/anual" className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-xs">Resumen anual</a>
      <button type="button" className="bg-gray-800 hover:bg-black text-white font-bold py-2 px-4 rounded text-xs" onClick={handleLogout}>Cerrar Sesión</button>
    </div>
  )
}
