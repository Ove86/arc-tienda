import Header from "@/components/Header";
import CrearTicket from "@/components/crear_ticket";
import VentasPanel from "@/components/ventas_panel";
import GastosPanel from "@/components/gastos_panel";
import MensualPanel from "@/components/mensual_panel";
import AnualPanel from "@/components/anual_panel";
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
    <>
      <Header />
      <div className="grid grid-cols-3 grid-rows-3 gap-6">
        <CrearTicket />  
        <VentasPanel />
        <GastosPanel />
        <MensualPanel />
        <AnualPanel />
      </div>
    </>
  );
}
