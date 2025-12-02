import Layout from '../components/Layout'
import AuthGuard from '../components/AuthGuard'
import '../styles/globals.css'

export default function App({ Component, pageProps }) {
  return (
    <Layout title="Resúmenes de Ventas y Gastos">
      <AuthGuard requireAuth={Component.requireAuth}>
        <Component {...pageProps} />
      </AuthGuard>
    </Layout>
  )
}