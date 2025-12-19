import { useRef } from "react";

export default function ImprimirVenta({ venta, onClose }) {
  const printRef = useRef();

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Comprobante de Venta</title>
          <style>
            @page { margin: 0; }
            body { margin: 0; padding: 0; font-family: Arial; }
            .container {
              width: 80%;
              max-height: 100vh;
              display: flex;
              flex-direction: column;
              margin: auto;
              padding: 20px;
              justify-content: center;
              align-items: center;
            }
            .header {
              width: 100%;
              padding: 40px 0px 20px 0px;
              text-align: center;
              border-bottom: 1px solid #ccc;
              display: flex;
              justify-content: space-between;
            }
            .numero {
              font-size: 10px;
              text-align: right;
              width: 100%;
            }
            .fecha {
              font-size: 13px;
              text-align: right;
              width: 100%;
              margin-top: 0px;
            }
            .comprobante { 
              width: 100%;
              font-size: 0.875rem;
              line-height: 1.25rem;
              text-align: left;
              color: rgb(107 114 128);
            }
            .comprobante h2 {
              text-align: center;
              margin-bottom: 50px;
              color: #111;
              font-size: 1.5rem;
            }
            .comprobante p {
              margin: 5px 0;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
              font-size: 0.875rem;
              line-height: 1.25rem;
              color: rgb(107 114 128);
            }
            .thead {
              text-transform: uppercase;
              font-size: 0.75rem;
              line-height: 1rem;
              background-color: rgb(102 102 102 / 1);
              color: #222;
            }
            .th {
              text-align: left;
              font-weight: 600;
              padding-left: 1.5rem;
              padding-right: 1.5rem;
              padding-top: 0.75rem;
              padding-bottom: 0.75rem;
            }
            .tr {
              border-bottom: 1px solid #e5e7eb;
              background-color: #fff;
            }
            .td {
              padding-left: 1.5rem;
              padding-right: 1.5rem;
              padding-top: 1rem;
              padding-bottom: 1rem;
              font-weight: 500;
              color: #111827;
            }
            .compra {
              text-align: center;
              margin-top: 50px;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
        <div class="container">
        <div class="header">
          <div style="text-align:left; display: flex; flex-direction: column; align-items: flex-start;">
            <img src="/logo_grande.svg" alt="Logo" style="width: auto; height: 20px; margin-bottom: 15px;" />
            <p style="text-align:left; font-size: 12px; margin: 0;">Manufacturas Segobriga SL</p>
            <p style="text-align:left; font-size: 12px; margin: 0;">B-12383832</p>
            <p style="text-align:left; font-size: 12px; margin: 0;">Calle Altura, 66</p>
            <p style="text-align:left; font-size: 12px; margin: 0;">12400 Segorbe (Castellón)</p>
            <p style="text-align:left; font-size: 12px; margin: 0;">644 401 875</p>
            <p style="text-align:left; font-size: 12px; margin: 0;">info@arcmoto.com</p>
          </div>
        <h3 style="margin-top: 0px;">Comprobante de Venta</h1>
        </div>
        
        <p class="numero"><strong>Número de pedido: </strong>${venta.id}</p>
        <p class="fecha"><strong>Fecha: </strong>${new Date(venta.fecha).toLocaleDateString()}</p>
        
        <div class="comprobante">
          <h2>Pedido</h2>
          <table class="table">
            <thead class="thead">
              <tr>
                <th scope="col" class="th">Producto</td>
                <th scope="col" class="th">Metodo de pago</td>
                <th scope="col" class="th">Cantidad</td>
                <th scope="col" class="th">Importe</td>
              </tr>
            </thead>
            <tbody>
              <tr class="tr">
                <td class="td">${venta.producto}</td>
                <td class="td">${venta.metodo_pago}</td>
                <td class="td">${venta.cantidad}</td>
                <td class="td">${venta.importe}€</td>
              </tr>
              <tr>
                <td class="td"></td>
                <td class="td"></td>
                <td class="td"><strong>Total:</strong></td>
                <td class="td"><strong>${venta.importe}€</strong></td>
              </tr>
            </tbody>
          </table>
          
        </div>
            <h3 class="compra">¡Gracias por su compra!</h3>
            <div class="footer">
              <p style="font-weight: 600;">Visítenos en <a href="https://www.arcmoto.com">www.arcmoto.com</a></p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div 
        ref={printRef} 
        className="bg-white p-6 rounded-lg max-w-md w-full"
      >
        <h2 className="text-xl font-bold mb-4">Pedido</h2>
        
        <div className="mb-4">
          <p><strong>Producto:</strong> {venta.producto}</p>
          <p><strong>Método de Pago:</strong> {venta.metodo_pago}</p>
          <p><strong>Cantidad:</strong> {venta.cantidad}</p>
          <p><strong>Importe:</strong> {venta.importe} €</p>
          <p><strong>Fecha:</strong> {new Date(venta.fecha).toLocaleDateString()}</p>
        </div>

        <div className="flex justify-between print:hidden">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Cerrar
          </button>
          <button 
            onClick={handlePrint}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-700"
          >
            Imprimir
          </button>
        </div>
      </div>
    </div>
  );
}