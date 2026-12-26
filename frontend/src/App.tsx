import { useAuth } from './auth/AuthContext'
import AuthPage from './auth/AuthPage'
import Dashboard from './Dashboard'

export default function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Loading CareerFlow…</div>
  }

  return user ? <Dashboard /> : <AuthPage />
}
