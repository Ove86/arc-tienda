import CrearTicket from "../components/crear_ticket";
import VentasPanel from "../components/ventas_panel";

export default function MainPanel() {
  return (
      <div className="flex flex-col lg:flex-row justify-center items-start gap-12 px-6 lg:mt-8 mb-6">
        <CrearTicket />
        <VentasPanel />
      </div>
  );
}

MainPanel.requireAuth = true
