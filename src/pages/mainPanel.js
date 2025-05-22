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
      <div className="flex flex-col lg:flex-row justify-center items-start gap-12 px-6 lg:mt-8 mb-6">
        <CrearTicket />  
        <VentasPanel />
      </div>
    </Layout>
  );
}
