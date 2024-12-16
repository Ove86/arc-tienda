import Header from "@/components/Header";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';


export default function mainPanel() {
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
  
    // Mientras verificamos la sesión, podemos mostrar un mensaje de carga
    if (!user) {
      return <p>Verificando sesión...</p>;
    }
  return (
    <>
    <Header />
    <div>mainPanel</div>
    </>
  )
}
