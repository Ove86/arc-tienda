'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Edit from '../icons/edit';
import Papelera from "../icons/papelera";

type Credencial = {
  id: number;
  sitio_web: string;
  usuario_cuenta: string;
  contrasena_cuenta: string;
  user_id?: string | null;
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [buscar, setBuscar] = useState('');
  const [credenciales, setCredenciales] = useState<Credencial[]>([]);
  const [hasUserId, setHasUserId] = useState<boolean | null>(null);
  const [modal, setModal] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  const [sitioWeb, setSitioWeb] = useState('');
  const [usuarioCuenta, setUsuarioCuenta] = useState('');
  const [contrasenaCuenta, setContrasenaCuenta] = useState('');
  const [credencialAEditar, setCredencialAEditar] = useState<Credencial | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUser(data.user);
        // Comprobar si la tabla tiene la columna `user_id`
        const check = await supabase.from('credenciales').select('user_id').limit(1);
        const userIdExists = !check.error;
        setHasUserId(userIdExists);

        if (userIdExists) {
          const { data: cuentas, error } = await supabase
            .from('credenciales')
            .select('*')
            .eq('user_id', data.user.id);
          if (!error && cuentas) setCredenciales(cuentas as any);
        } else {
          // Si no existe user_id, traemos todas las cuentas (mientras actualizas la BD)
          const { data: cuentas, error } = await supabase.from('credenciales').select('*');
          if (!error && cuentas) setCredenciales(cuentas as any);
          console.warn('La tabla `credenciales` no tiene columna `user_id`. Todas las cuentas se muestran para cualquier usuario. Añade `user_id` para aislar por usuario.');
        }
      } else {
        router.push('/');
      }
    };
    checkUser();
  }, [router]);

  const credencialesFiltradas = credenciales.filter((cuenta) =>
    cuenta.sitio_web.toLowerCase().includes(buscar.toLowerCase())
  );

  function modalAnadir() {
    setModal(true);
  }

  async function cerrarSesion() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert('Error al cerrar sesión: ' + error.message);
      return;
    }

    router.push('/');
  }

  function cerrarModal() {
    setModal(false);
    setModalEditar(false);
  }

  function modalEdit(id: number) {
    const cuenta = credenciales.find((c) => c.id === id);
    if (cuenta) {
      setCredencialAEditar(cuenta);
      setModalEditar(true);
    }
  }

  async function borrar(id: number) {
    const resultado = confirm('¿Estás seguro de que deseas eliminar este elemento?');
    if (!resultado) {
      return;
    }

    let builder: any = supabase.from('credenciales').delete().eq('id', id);
    if (hasUserId) builder = builder.eq('user_id', user.id);
    const { error } = await builder;

    if (error) {
      alert('Error al eliminar de la base de datos: ' + error.message);
      return;
    }

    setCredenciales((prev) => prev.filter((cuenta) => cuenta.id !== id));
  }

  async function guardarCuenta(e: React.FormEvent) {
  e.preventDefault();
  
  // 1. Validamos que los campos no estén vacíos y que tengamos el usuario cargado
  if (!sitioWeb || !usuarioCuenta || !contrasenaCuenta || !user) return;

  // 2. Insertamos los datos en la tabla de Supabase
  const payload: any = {
    sitio_web: sitioWeb,
    usuario_cuenta: usuarioCuenta,
    contrasena_cuenta: contrasenaCuenta,
  };
  if (hasUserId === true) payload.user_id = user.id;

  let insertResp = await supabase.from('credenciales').insert([payload]).select();

  // Si no sabemos si existe user_id y recibimos error por esa columna, reintentamos sin ella
  if (insertResp.error && hasUserId === null && String(insertResp.error.message || '').toLowerCase().includes('could not find')) {
    delete payload.user_id;
    setHasUserId(false);
    insertResp = await supabase.from('credenciales').insert([payload]).select();
  }

  if (insertResp.error) {
    alert('Error al guardar en la base de datos: ' + insertResp.error.message);
    return;
  }

  if (insertResp.data && insertResp.data[0]) {
    setCredenciales((prev) => [...prev, insertResp.data[0]]);
  }

    // 4. Limpiamos los inputs y cerramos el modal (esto lo dejas como lo tenías)
    setSitioWeb('');
    setUsuarioCuenta('');
    setContrasenaCuenta('');
    setModal(false);
  }

  async function guardarEdicion(e: React.FormEvent) {
    e.preventDefault();
    
    if (!credencialAEditar) return;

    let builder: any = supabase
      .from('credenciales')
      .update({
        sitio_web: credencialAEditar.sitio_web,
        usuario_cuenta: credencialAEditar.usuario_cuenta,
        contrasena_cuenta: credencialAEditar.contrasena_cuenta,
      })
      .eq('id', credencialAEditar.id);
    if (hasUserId) builder = builder.eq('user_id', user.id);
    const { data, error } = await builder.select();

    if (error) {
      alert('Error al guardar en la base de datos: ' + error.message);
      return;
    }

    if (data && data[0]) {
      setCredenciales((prev) =>
        prev.map((cuenta) => (cuenta.id === data[0].id ? data[0] : cuenta))
      );
    }

    setModalEditar(false);
    setCredencialAEditar(null);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_30%),linear-gradient(135deg,_#020617_0%,_#0f172a_45%,_#111827_100%)] px-4 py-5 text-slate-100 sm:px-6 lg:px-8 lg:py-8">
      {modal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900/95 p-6 shadow-2xl sm:p-8">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">Nuevo</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Añadir nueva cuenta</h2>
            </div>
            <form className="space-y-4" onSubmit={guardarCuenta}>
              <div>
                <label htmlFor="sitio_web" className="mb-2 block text-sm font-medium text-slate-300">Web</label>
                <input type="text" id="sitio_web" placeholder="Netflix" className="w-full rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" value={sitioWeb} onChange={(e) => setSitioWeb(e.target.value)} />
              </div>
              <div>
                <label htmlFor="usuario_cuenta" className="mb-2 block text-sm font-medium text-slate-300">Usuario</label>
                <input type="text" id="usuario_cuenta" placeholder="usuario@email.com" className="w-full rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" value={usuarioCuenta} onChange={(e) => setUsuarioCuenta(e.target.value)} />
              </div>
              <div>
                <label htmlFor="contrasena_cuenta" className="mb-2 block text-sm font-medium text-slate-300">Contraseña</label>
                <input type="text" id="contrasena_cuenta" placeholder="••••••••" className="w-full rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" value={contrasenaCuenta} onChange={(e) => setContrasenaCuenta(e.target.value)} />
              </div>
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={cerrarModal} className="rounded-2xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white">Cancelar</button>
                <button type="submit" className="rounded-2xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {modalEditar ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900/95 p-6 shadow-2xl sm:p-8">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">Editar</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Editar cuenta</h2>
            </div>
            <form className="space-y-4" onSubmit={guardarEdicion}>
              <div>
                <label htmlFor="editar_web" className="mb-2 block text-sm font-medium text-slate-300">Web</label>
                <input type="text" id="editar_web" placeholder="Web" className="w-full rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" value={credencialAEditar?.sitio_web ?? ''} onChange={(e) => setCredencialAEditar((prev) => prev ? { ...prev, sitio_web: e.target.value } : null)} />
              </div>
              <div>
                <label htmlFor="editar_usuario" className="mb-2 block text-sm font-medium text-slate-300">Usuario</label>
                <input type="text" id="editar_usuario" placeholder="Usuario" className="w-full rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" value={credencialAEditar?.usuario_cuenta ?? ''} onChange={(e) => setCredencialAEditar((prev) => prev ? { ...prev, usuario_cuenta: e.target.value } : null)} />
              </div>
              <div>
                <label htmlFor="editar_password" className="mb-2 block text-sm font-medium text-slate-300">Contraseña</label>
                <input type="text" id="editar_password" placeholder="Contraseña" className="w-full rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30" value={credencialAEditar?.contrasena_cuenta ?? ''} onChange={(e) => setCredencialAEditar((prev) => prev ? { ...prev, contrasena_cuenta: e.target.value } : null)} />
              </div>
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={cerrarModal} className="rounded-2xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white">Cancelar</button>
                <button type="submit" className="rounded-2xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">Editar</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row">
        <aside className="w-full rounded-[32px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur-xl lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:w-[340px]">
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">Tu vault</p>
                <h1 className="mt-2 text-3xl font-semibold text-white">Gestiona tus contraseñas</h1>
              </div>

              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-4 text-sm text-cyan-100">
                <p className="font-medium">Hola, {user?.email ?? 'usuario'}</p>
                <p className="mt-1 text-cyan-100/80">Tienes {credenciales.length} cuentas guardadas.</p>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-300">Buscar por sitio web</label>
                <input
                  type="text"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30"
                  placeholder="Buscar..."
                  value={buscar}
                  onChange={(e) => setBuscar(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                onClick={modalAnadir}
              >
                <span className="text-lg">+</span>
                Añadir cuenta
              </button>

              <button
                type="button"
                className="flex w-full items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
                onClick={cerrarSesion}
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 rounded-[32px] border border-white/10 bg-slate-900/70 p-4 shadow-2xl backdrop-blur-xl sm:p-6">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">Cuentas</p>
              <h2 className="text-2xl font-semibold text-white">Tus accesos protegidos</h2>
            </div>
            <div className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">
              {credencialesFiltradas.length} elementos
            </div>
          </div>

          {credencialesFiltradas.length > 0 ? (
            <div className="space-y-3">
              {credencialesFiltradas.map((cuenta) => (
                <div key={cuenta.id} className="rounded-2xl border border-white/10 bg-slate-800/70 p-4 shadow-lg transition hover:border-cyan-400/40 hover:bg-slate-800">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="mb-3 inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-sm font-medium text-cyan-200">
                        {cuenta.sitio_web}
                      </div>
                      <p className="text-sm text-slate-400">Usuario</p>
                      <p className="truncate text-base font-medium text-white">{cuenta.usuario_cuenta}</p>
                      <p className="mt-2 text-sm text-slate-400">Contraseña</p>
                      <p className="font-mono text-sm text-slate-200">{cuenta.contrasena_cuenta}</p>
                    </div>

                    <div className="flex items-center gap-2 sm:self-center">
                      <button type="button" className="rounded-full border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-emerald-300 transition hover:bg-emerald-500/20" onClick={() => modalEdit(cuenta.id)}>
                        <Edit className="h-4 w-4 stroke-current fill-none" />
                      </button>
                      <button type="button" className="rounded-full border border-rose-500/20 bg-rose-500/10 p-2.5 text-rose-300 transition hover:bg-rose-500/20" onClick={() => borrar(cuenta.id)}>
                        <Papelera className="h-4 w-4 stroke-current fill-none" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/50 p-10 text-center text-slate-400">
              <p className="text-lg font-medium text-slate-200">No se encontraron resultados</p>
              <p className="mt-2 text-sm">Prueba con otro nombre de sitio web o añade una nueva cuenta.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}