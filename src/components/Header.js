import { supabase } from '../lib/supabaseClient';
import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Header() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  const handleLogout = async () => {
      await supabase.auth.signOut();
      setUser(null); // Limpia el usuario del estado
      router.push('/');
    };


  return (
    <div className="flex justify-between">
      <a href="/">Tienda ARC</a>
      <a href="/carrito">Carrito</a>
      <button type="button" onClick={handleLogout}>Cerrar Sesión</button>
    </div>
  )
}
