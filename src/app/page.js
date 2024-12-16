import Image from "next/image";

export default function Home() {
  return (
    <>
    <Image
      src="/logo.svg" alt="Logo ARC" width={116} height={93} className="m-8 w-10"
    />
     
    <main className="flex flex-col items-center justify-between p-24">
      <div className="border border-gray-500 p-6 text-gray-800 rounded-lg flex flex-col shadow-lg">
        <label className="text-xs">Usuario:</label>
        <input type="text" className="border border-gray-500 p-2 mb-4 rounded" />
        <label className="text-xs">Contraseña:</label>
        <input type="text" className="border border-gray-500 p-2 mb-4 rounded" />

        <button className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">Iniciar sesión</button>

      </div>

    </main>
    </>
  );
}
