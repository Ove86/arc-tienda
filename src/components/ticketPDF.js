export default function TicketPDF({ venta }) {
  return (
    <main style={{ padding: "16px", backgroundColor: "white", width: "100%" }}>
  <div style={{ display: "flex", alignItems: "center" }}>
    <img
      src="/logo.svg"
      alt="Logo"
      width={100}
      height={100}
      style={{ height: "40px" }}
      crossOrigin="anonymous"
    />
    <h2>Ticket de venta</h2>
    <p>Fecha: {new Date(venta.Fecha).toLocaleDateString()}</p>
  </div>
  <p>Nº de venta: {venta.id}</p>
  <div>
    <p>Venta ID: {venta.id}</p>
    <p>Producto: {venta.producto}</p>
    <p>Método de Pago: {venta.metodo_pago}</p>
    <p>Importe: {venta.importe}€</p>
    <p>Fecha: {new Date(venta.Fecha).toLocaleDateString()}</p>
  </div>
</main>
  )
}
