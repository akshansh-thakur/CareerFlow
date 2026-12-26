import { useState, type FormEvent } from 'react'
import { ArrowRight, GraduationCap, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { login, register } from '../lib/api'
import { useAuth } from './AuthContext'

type Mode = 'login' | 'register'

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'student' | 'recruiter'>('student')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { signIn } = useAuth()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const result = mode === 'login'
        ? await login(email, password)
        : await register(fullName, email, password, role)
      signIn(result.token, result.user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-indigo-600 p-10 text-white md:flex">
          <div>
            <div className="mb-12 flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/15"><GraduationCap size={25}/></div>
              <div><p className="text-xl font-bold">CareerFlow</p><p className="text-xs text-indigo-100">Campus placement portal</p></div>
            </div>
            <p className="text-sm font-semibold uppercase tracking-[.18em] text-indigo-200">Your career starts here</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight">One platform.<br/>Every opportunity.</h1>
            <p className="mt-5 max-w-sm text-sm leading-6 text-indigo-100">Connect students, recruiters and placement teams through a single campus recruitment workspace.</p>
          </div>
          <p className="text-xs text-indigo-200">CareerFlow · Integrated Campus Placement & Recruitment Platform</p>
        </div>

        <div className="p-7 sm:p-10">
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white"><GraduationCap size={22}/></div>
            <div><p className="font-bold text-slate-900">CareerFlow</p><p className="text-xs text-slate-500">Campus placement portal</p></div>
          </div>
          <p className="text-sm font-semibold text-indigo-600">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{mode === 'login' ? 'Sign in to CareerFlow' : 'Create your account'}</h2>
          <p className="mt-2 text-sm text-slate-500">{mode === 'login' ? 'Enter your credentials to access your workspace.' : 'Register as a student or recruiter to continue.'}</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {mode === 'register' && (
              <>
                <label className="block text-sm font-medium text-slate-700">Full name
                  <span className="relative mt-1.5 block"><UserRound className="absolute left-3 top-3 text-slate-400" size={17}/><input required minLength={2} maxLength={120} value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"/></span>
                </label>
                <label className="block text-sm font-medium text-slate-700">Account type
                  <select value={role} onChange={e => setRole(e.target.value as 'student' | 'recruiter')} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-indigo-500">
                    <option value="student">Student</option>
                    <option value="recruiter">Recruiter</option>
                  </select>
                </label>
              </>
            )}
            <label className="block text-sm font-medium text-slate-700">Email address
              <span className="relative mt-1.5 block"><Mail className="absolute left-3 top-3 text-slate-400" size={17}/><input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"/></span>
            </label>
            <label className="block text-sm font-medium text-slate-700">Password
              <span className="relative mt-1.5 block"><LockKeyhole className="absolute left-3 top-3 text-slate-400" size={17}/><input required minLength={mode === 'register' ? 8 : 1} maxLength={72} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"/></span>
            </label>
            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{error}</p>}
            <button disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} {!submitting && <ArrowRight size={17}/>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }} className="font-semibold text-indigo-600 hover:text-indigo-700">
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </p>
          <p className="mt-5 text-center text-xs text-slate-400">TPO and administrator accounts are provisioned by an authorized administrator.</p>
        </div>
      </section>
    </main>
  )
}
