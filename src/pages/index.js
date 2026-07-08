import Layout from "../components/Layout";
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
    e.preventDefault();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message || 'Error al iniciar sesión');
        setPassword('');
        return;
      }

      // data puede contener { user, session }
      const userFromData = data?.user ?? data?.session?.user ?? null;
      if (userFromData) {
        setUser(userFromData);
        router.push('/mainPanel');
      } else {
        setError('Inicio de sesión fallido: respuesta inesperada');
      }
    } catch (err) {
      setError(err?.message ?? 'Error al iniciar sesión');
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
      <main className="flex flex-col items-center justify-between lg:p-24">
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
          <div className="border border-gray-500 p-6 text-gray-800 rounded-lg flex flex-col shadow-lg gap-6 max-md:w-10/12 w-1/3">
            <p className="text-center">Bienvenido, <br/> {user.email}</p>
            <a href="/mainPanel" className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-center">Ir al panel principal</a>
            <button onClick={handleLogout} className="bg-gray-800 hover:bg-black text-white font-bold py-2 px-4 rounded">
              Cerrar sesión
            </button>
          </div>
        )}
      </main>
  );
}

Home.requireAuth = false;
