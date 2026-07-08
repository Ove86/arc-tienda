import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import {supabase} from '../lib/supabaseClient';
import Image from "next/image";

export default function Header() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [session, setSession] = useState(null)

  useEffect(() => {
    let mounted = true

    async function checkSession() {
      try {
        let currentSession = null
        if (supabase.auth && typeof supabase.auth.getSession === 'function') {
          const { data } = await supabase.auth.getSession()
          currentSession = data?.session ?? null
        } else if (supabase.auth && typeof supabase.auth.session === 'function') {
          currentSession = supabase.auth.session()
        }
        if (!mounted) return
        setSession(currentSession)
      } catch (err) {
        if (!mounted) return
        setSession(null)
      } finally {
        if (mounted) setIsLoading(false)
      }
    }

    checkSession()

    const listener = supabase.auth?.onAuthStateChange?.((event, payload) => {
      const newSession = payload?.session ?? payload ?? null
      if (mounted) setSession(newSession)
    }) || null

    return () => {
      mounted = false
      try {
        if (listener?.data?.unsubscribe) listener.data.unsubscribe()
        if (listener?.subscription?.unsubscribe) listener.subscription.unsubscribe()
        if (typeof listener === 'function') listener()
      } catch (e) { /* ignore */ }
    }
  }, [])

  // Esconder/mostrar el menu responsive
  const toggleMenu = () => {
    const button = document.querySelector('[data-collapse-toggle="navbar-default"]');
    const menu = document.getElementById('navbar-default');
    if (button && menu) {
      menu.classList.toggle('hidden');
      menu.classList.toggle('block');
    }
  };
  
  // Salir de la sesión
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    router.push('/');
  };

  if (isLoading) return null // opcional: spinner ligero

  return (
    <nav className="bg-white border-gray-200">
      <div className="w-full flex flex-wrap items-center justify-between p-8">
        <a href="/mainPanel" className="flex items-center space-x-3 rtl:space-x-reverse">
            <Image src="/logo.svg" alt="Logo ARC" width={100} height={100} className="h-8" />
        </a>
        <button data-collapse-toggle="navbar-default" type="button" className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-lg md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 " aria-controls="navbar-default" aria-expanded="false" id="navbar" onClick={toggleMenu}>
            <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 17 14">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 1h15M1 7h15M1 13h15"/>
            </svg>
        </button>
        <div className="hidden w-full md:block md:w-auto" id="navbar-default">
          <ul className="font-medium flex flex-col p-4 md:p-0 mt-4 border border-gray-100 rounded-lg bg-gray-50 md:flex-row md:space-x-8 rtl:space-x-reverse md:mt-0 md:border-0 md:bg-white lg:items-center">
            <li>
              <a href="/mainPanel" className="block py-2 px-3 text-gray-900 hover:text-red-500 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:p-0 font-semibold" aria-current="page">Crear Ticket</a>
            </li>
            <li>
              <a href="/ventas" className="block py-2 px-3 text-gray-900 hover:text-red-500 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:p-0">Ventas</a>
            </li>
            <li>
              <a href="/gastos" className="block py-2 px-3 text-gray-900 hover:text-red-500 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:p-0">Gastos</a>
            </li>
            <li>
              <a href="/mensual" className="block py-2 px-3 text-gray-900 hover:text-red-500 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:p-0">Resumen Mensual</a>
            </li>
            <li>
              <a href="/anual" className="block py-2 px-3 text-gray-900 hover:text-red-500 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:p-0">Resumen Anual</a>
            </li>
            <li>
              <a href="/gestor" className="block py-2 px-3 text-gray-900 hover:text-red-500 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:p-0">Gestor</a>
            </li>
            {/* <li>
              <a href="/facturas" className="block py-2 px-3 text-gray-900 hover:text-red-500 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:p-0">Facturas</a>
            </li> */}
            <li>
              {session ? (
  
                <button type="button" className="bg-gray-900 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded text-xs" onClick={handleLogout}>Cerrar Sesión</button>
              ) : (
                <a href="/" className="bg-red-500 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded text-xs">Iniciar Sesión</a>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
