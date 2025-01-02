import Layout from "@/components/Layout";
import CrearTicket from "@/components/crear_ticket";
import VentasPanel from "@/components/ventas_panel";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";

export default function MainPanel() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  
  useEffect(() => {
    const fetchData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/");
      return;
      } else {
      setUser(session.user);
      }
    };
    
    fetchData();
  }, []);
    

  return (
    <Layout title="Panel principal">
      <div className="flex justify-center items-center p-8 gap-12">
        <CrearTicket />  
        <VentasPanel />
      </div>
    </Layout>
  );
}
