import { useRef } from "react";

export default function ImprimirMensual({ gastos, ventas, onClose, onCloseGastos }) {
  const printRef = useRef();

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Comprobante de mensual</title>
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
            .encabezado {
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
              font-size: 15px;
              text-align: right;
              width: 100%;
              margin-top: 0px;
            }
            .comprobante { 
              padding: 20px;
              width: 80%;
            }
            .comprobante h2 {
              text-align: center;
              margin-bottom: 50px;
            }
            .comprobante p {
              margin: 5px 0;
            }
            .table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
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
        <div class="encabezado">
        <img src="/logo.svg" alt="Logo" style="width: 30px; height: auto;" />
        <h3>Comprobante de mensual</h1>
        </div>
        
        <p class="numero"><strong>Número de pedido: </strong>${gastos.id}</p>
        <p class="fecha"><strong>Fecha: </strong>${new Date(gastos.Fecha).toLocaleDateString()}</p>
        
        <div class="comprobante">
          <h2>Pedido</h2>
            <table class="table">
                <tr style="text-align: center;">
                  <th style="background-color: #f2f2f2; font-weight: 600; border: 3px solid white; padding: 6px;">Producto</td>
                  <th style="background-color: #f2f2f2; font-weight: 600; border: 3px solid white; padding: 6px;">Metodo de pago</td>
                  <th style="background-color: #f2f2f2; font-weight: 600; border: 3px solid white; padding: 6px;">Cantidad</td>
                  <th style="background-color: #f2f2f2; font-weight: 600; border: 3px solid white; padding: 6px;">Importe</td>
                </tr>
                <tr style="text-align: center;">
                  <td style="padding: 6px 20px;">${gastos.producto}</td>
                  <td style="padding: 6px;">${gastos.metodo_pago}</td>
                  <td style="padding: 6px;">1</td>
                  <td style="padding: 6px;">${gastos.importe}€</td>
                </tr>
                <tr style="text-align: center;">
                  <td style="padding: 6px;"></td>
                  <td style="padding: 6px;"></td>
                  <td style="padding: 6px;"><strong>Total:</strong></td>
                  <td style="padding: 6px;"><strong>${gastos.importe}€</strong></td>
                </tr>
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
          <p><strong>Producto:</strong> {gastos.producto}</p>
          <p><strong>Método de Pago:</strong> {gastos.metodo_pago}</p>
          <p><strong>Importe:</strong> {gastos.importe} €</p>
          <p><strong>Fecha:</strong> {new Date(gastos.Fecha).toLocaleDateString()}</p>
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
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Imprimir
          </button>
        </div>
      </div>
    </div>
  );
}