import "./globals.css";

export const metadata = {
  title: "Tienda ARC",
  description: "Productos y ventas ARC",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        {children}
      </body>
    </html>
  );
}
