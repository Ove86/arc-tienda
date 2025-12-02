// ...existing code...
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from "../lib/supabaseClient";

export default function AuthGuard({ children, requireAuth }) {
    const router = useRouter()
    const [loading, setLoading] = useState(Boolean(requireAuth))
    const [session, setSession] = useState(null)

    useEffect(() => {
        let mounted = true
        if (!requireAuth) {
            setLoading(false)
            return
        }

        async function init() {
            try {
                // soporte para API nueva y antigua de supabase
                let currentSession = null
                if (supabase.auth && typeof supabase.auth.getSession === 'function') {
                    const { data } = await supabase.auth.getSession()
                    currentSession = data?.session ?? null
                } else if (supabase.auth && typeof supabase.auth.session === 'function') {
                    currentSession = supabase.auth.session()
                }

                if (!mounted) return
                setSession(currentSession)
                setLoading(false)
                if (!currentSession) router.replace('/') // redirigir a página pública (index)
            } catch (err) {
                if (!mounted) return
                setSession(null)
                setLoading(false)
                router.replace('/')
            }
        }

        init()

        const { data: listener } = supabase.auth?.onAuthStateChange?.((event, payload) => {
            const newSession = payload?.session ?? payload ?? null
            setSession(newSession)
            if (!newSession && requireAuth) router.replace('/')
        }) || {}

        return () => {
            mounted = false
            // limpieza segura del listener
            try {
                if (listener?.unsubscribe) listener.unsubscribe()
                if (listener?.subscription?.unsubscribe) listener.subscription.unsubscribe()
            } catch (e) { /* ignore */ }
        }
    }, [requireAuth, router])

    if (loading) return null // puedes devolver un spinner ligero aquí

    return children
}