
import {
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Users,
} from 'lucide-react'

import { useAuth } from './auth/AuthContext'
import AdminDashboard from './AdminDashboard'
import StudentDashboard from './StudentDashboard'
import OpportunitiesDashboard from './OpportunitiesDashboard'
const stats = [
  {
    label: 'Active opportunities',
    value: '24',
    note: '+4 this month',
    icon: BriefcaseBusiness,
  },
  {
    label: 'Registered students',
    value: '1,248',
    note: '+12% this semester',
    icon: GraduationCap,
  },
  {
    label: 'Companies onboarded',
    value: '38',
    note: 'across 6 sectors',
    icon: Building2,
  },
  {
    label: 'Offers received',
    value: '186',
    note: '+18 this month',
    icon: ChartNoAxesCombined,
  },
]

const opportunities = [
  {
    company: 'Google',
    role: 'Software Engineer Intern',
    location: 'Bengaluru / Hybrid',
    deadline: '12 Jan 2027',
    status: 'Open',
    initials: 'G',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    company: 'Microsoft',
    role: 'Explore Program',
    location: 'Remote',
    deadline: '18 Jan 2027',
    status: 'Open',
    initials: 'M',
    color: 'bg-sky-100 text-sky-700',
  },
  {
    company: 'Deloitte',
    role: 'Technology Analyst',
    location: 'Gurugram',
    deadline: '22 Jan 2027',
    status: 'Reviewing',
    initials: 'D',
    color: 'bg-emerald-100 text-emerald-700',
  },
]

export default function Dashboard() {
  const { user, signOut } = useAuth()

  if (user?.role === 'student') {
  return <StudentDashboard />
}

  // Show the dedicated admin dashboard for administrators.
  if (user?.role === 'admin') {
    return <AdminDashboard />
  }

  if (user?.role === 'recruiter' || user?.role === 'tpo') {
  return <OpportunitiesDashboard />
}

  const initials =
    user?.full_name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'CF'

  const roleLabel =
    user?.role === 'tpo'
      ? 'Placement Officer'
      : user?.role === 'recruiter'
        ? 'Recruiter'
        : 'Student'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-5 py-6 lg:block">

        <div className="mb-10 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
            <GraduationCap size={22} />
          </div>

          <div>
            <p className="text-lg font-bold tracking-tight">
              CareerFlow
            </p>
            <p className="text-xs text-slate-500">
              Campus placement portal
            </p>
          </div>
        </div>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">
          <a className="flex items-center gap-3 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700">
            <LayoutDashboard size={18} />
            Overview
          </a>

          <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
            <BriefcaseBusiness size={18} />
            Opportunities
          </a>

          <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
            <Users size={18} />
            Students
          </a>

          <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
            <Building2 size={18} />
            Companies
          </a>

          <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
            <CalendarDays size={18} />
            Placement drives
          </a>

          <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
            <ChartNoAxesCombined size={18} />
            Reports
          </a>
        </nav>

        <div className="absolute bottom-6 left-5 right-5">

          <a className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600">
            <Settings size={18} />
            Settings
          </a>

          <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">

            <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {user?.full_name}
              </p>
              <p className="text-xs text-slate-500">
                {roleLabel}
              </p>
            </div>

            <button
              onClick={signOut}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <LogOut size={17} />
            </button>

          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:pl-64">

        <header className="sticky top-0 z-10 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur sm:px-8">

          <p className="text-sm text-slate-500">
            Workspace /
            <span className="font-medium text-slate-800">
              {' '}Overview
            </span>
          </p>

          <div className="flex items-center gap-3">

            <button className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-500 sm:flex">
              <Search size={16} />
              Search anything
            </button>

            <button
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600"
            >
              <Bell size={18} />
            </button>

            <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {initials}
            </div>

            <button
              onClick={signOut}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>

          </div>
        </header>

        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

          {/* Welcome */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

            <div>
              <p className="mb-2 text-sm font-semibold text-indigo-600">
                CAREERFLOW WORKSPACE
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Welcome, {user?.full_name.split(' ')[0]}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                You are signed in as {roleLabel.toLowerCase()}.
              </p>
            </div>

            {user?.role === 'tpo' && (
              <button className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700">
                Create placement drive
                <ArrowUpRight size={16} />
              </button>
            )}

          </div>

          {/* TPO dashboard */}
          {user?.role === 'tpo' ? (
            <>
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {stats.map(({ label, value, note, icon: Icon }) => (
                  <article
                    key={label}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">
                        {label}
                      </p>

                      <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                        <Icon size={19} />
                      </span>
                    </div>

                    <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                      {value}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {note}
                    </p>
                  </article>
                ))}

              </section>

              <section className="mt-7 grid gap-5 xl:grid-cols-[1.6fr_1fr]">

                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-slate-900">
                        Recent opportunities
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        Latest jobs and internships shared with students
                      </p>
                    </div>

                    <button className="text-sm font-semibold text-indigo-600">
                      View all
                    </button>
                  </div>

                  <div className="space-y-1">

                    {opportunities.map((job) => (
                      <div
                        key={job.company}
                        className="flex flex-col gap-3 border-t border-slate-100 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >

                        <div className="flex items-center gap-3">

                          <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-bold ${job.color}`}>
                            {job.initials}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {job.role}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500">
                              {job.company} · {job.location}
                            </p>
                          </div>

                        </div>

                        <div className="flex items-center gap-4 pl-[52px] sm:pl-0">

                          <div>
                            <p className="text-xs text-slate-400">
                              Deadline
                            </p>

                            <p className="text-xs font-medium text-slate-700">
                              {job.deadline}
                            </p>
                          </div>

                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            job.status === 'Open'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}>
                            {job.status}
                          </span>

                        </div>
                      </div>
                    ))}

                  </div>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

                  <div className="mb-5">
                    <h2 className="font-bold text-slate-900">
                      Placement snapshot
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Current academic year
                    </p>
                  </div>

                  <div className="rounded-xl bg-indigo-50 p-4">

                    <p className="text-sm font-medium text-indigo-900">
                      Students placed
                    </p>

                    <div className="mt-2 flex items-end justify-between">
                      <p className="text-3xl font-bold text-indigo-950">
                        186
                        <span className="text-sm font-medium text-indigo-600">
                          {' '}/ 420
                        </span>
                      </p>

                      <p className="text-xs font-semibold text-indigo-700">
                        44.3%
                      </p>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-indigo-100">
                      <div className="h-full w-[44.3%] rounded-full bg-indigo-600" />
                    </div>

                  </div>

                  <div className="mt-5 space-y-4">

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">
                        Highest package
                      </span>
                      <span className="text-sm font-bold text-slate-800">
                        ₹24 LPA
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">
                        Average package
                      </span>
                      <span className="text-sm font-bold text-slate-800">
                        ₹8.6 LPA
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">
                        Active drives
                      </span>
                      <span className="text-sm font-bold text-slate-800">
                        6
                      </span>
                    </div>

                  </div>
                </article>

              </section>
            </>
          ) : (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-slate-900">
                Your workspace is ready
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Your {roleLabel.toLowerCase()} workspace is connected.
                Student profiles, recruitment tools and placement
                workflows will appear here as we build the next modules.
              </p>

            </section>
          )}

          <p className="mt-8 text-center text-xs text-slate-400">
            CareerFlow · Integrated Campus Placement & Recruitment Platform
          </p>

        </div>
      </main>
    </div>
  )

  
}
