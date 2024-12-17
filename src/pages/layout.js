import "./styles/globals.css";

export const metadata = {
  title: "Tiendas ARC",
  description: "Productos y ventas ARC",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta httpEquiv="X-UA-Compatible" content="ie=edge" />
      <body>
        {children}
      </body>
    </html>
  );
}
