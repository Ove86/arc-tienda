import Layout from "@/components/Layout";
import Image from "next/image";
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient'; // Importa el cliente de Supabase
import { useRouter } from 'next/router';

export default function Home() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const router = useRouter();

  // Función para manejar el inicio de sesión
  const handleLogin = async (e) => {
    e.preventDefault(); // Evita el comportamiento predeterminado del formulario

    try {
      const { data: session, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      setUser(session.user); // Guarda al usuario en el estado
      router.push('/mainPanel');
    } catch (error) {
      setError('Error al iniciar sesión, inténtelo nuevamente'); // Muestra el mensaje de error si ocurre alguno
      setPassword('');
    }
  };

  // Función para cerrar sesión
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null); // Limpia el usuario del estado
  };

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
      }
    };

    checkSession();
  }, []);

  return (
    <Layout title="Inicio de sesión">
      
      <Image
        src="/logo.svg" alt="Logo ARC" width={116} height={93} className="m-8 w-10"
      />
      
      <main className="flex flex-col items-center justify-between p-24">
        {!user ? (
          <form className="border border-gray-500 p-6 text-gray-800 rounded-lg flex flex-col shadow-lg" onSubmit={handleLogin}>
            <label className="text-xs">Usuario:</label>
            <input 
              type="email" 
              className="border border-gray-500 p-2 mb-4 rounded" 
              placeholder="Correo electrónico" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
            />
            <label className="text-xs">Contraseña:</label>
            <input 
              type="password" 
              className="border border-gray-500 p-2 mb-4 rounded"
              placeholder="Contraseña" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button 
              type="submit"
              className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
              Iniciar sesión
            </button>
            {error && <p className="text-red-500">{error}</p>}

          </form>
        ):(
          // Mostrar el usuario y un boton para cerrar sesión
          <div className="border border-gray-500 p-6 text-gray-800 rounded-lg flex flex-col shadow-lg gap-6">
            <p className="text-center text-xs">Bienvenido, <br/> {user.email}</p>
            <a href="/mainPanel" className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-center">Ir al panel principal</a>
            <button onClick={handleLogout} className="bg-gray-800 hover:bg-black text-white font-bold py-2 px-4 rounded">
              Cerrar sesión
            </button>
          </div>
        )}
      </main>
    </Layout>
  );
}
