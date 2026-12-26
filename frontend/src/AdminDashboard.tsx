
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Building2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react'

import {
  fetchAdminUsers,
  updateUserRole,
  updateUserStatus,
  type AdminUser,
} from './lib/admin'

import { useAuth } from './auth/AuthContext'

type RoleFilter = 'all' | AdminUser['role']

export default function AdminDashboard() {
  const { user, signOut } = useAuth()

  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await fetchAdminUsers()
      setUsers(result.users)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load users.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const filtered = useMemo(() => {
    return users.filter((item) => {
      const matchesRole =
        roleFilter === 'all' || item.role === roleFilter

      const needle = query.trim().toLowerCase()

      const matchesQuery =
        !needle ||
        item.full_name.toLowerCase().includes(needle) ||
        item.email.toLowerCase().includes(needle)

      return matchesRole && matchesQuery
    })
  }, [users, roleFilter, query])

  const counts = useMemo(() => ({
    total: users.length,
    students: users.filter(
      (u) => u.role === 'student'
    ).length,
    recruiters: users.filter(
      (u) => u.role === 'recruiter'
    ).length,
    staff: users.filter(
      (u) => u.role === 'admin' || u.role === 'tpo'
    ).length,
  }), [users])

  async function changeRole(
    target: AdminUser,
    role: AdminUser['role']
  ) {
    if (target.id === user?.id) return

    setBusyId(target.id)
    setNotice('')
    setError('')

    try {
      await updateUserRole(target.id, role)

      setNotice(
        `Updated ${target.full_name}'s role to ${role}.`
      )

      await loadUsers()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not update role.'
      )
    } finally {
      setBusyId(null)
    }
  }

  async function toggleStatus(target: AdminUser) {
    if (target.id === user?.id) return

    const next = !target.is_active

    const confirmed = window.confirm(
      `${next ? 'Activate' : 'Deactivate'} ${target.full_name}'s account?`
    )

    if (!confirmed) return

    setBusyId(target.id)
    setNotice('')
    setError('')

    try {
      await updateUserStatus(target.id, next)

      setNotice(
        `${target.full_name}'s account is now ${
          next ? 'active' : 'inactive'
        }.`
      )

      await loadUsers()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not update account status.'
      )
    } finally {
      setBusyId(null)
    }
  }

  const statCards = [
    {
      label: 'Total accounts',
      value: counts.total,
      icon: Users,
    },
    {
      label: 'Students',
      value: counts.students,
      icon: GraduationCap,
    },
    {
      label: 'Recruiters',
      value: counts.recruiters,
      icon: Building2,
    },
    {
      label: 'TPO & admins',
      value: counts.staff,
      icon: ShieldCheck,
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-5 py-6 lg:block">

        <div className="mb-10 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
            <GraduationCap size={22} />
          </div>

          <div>
            <p className="text-lg font-bold">CareerFlow</p>
            <p className="text-xs text-slate-500">
              Admin workspace
            </p>
          </div>
        </div>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">
          Administration
        </p>

        <nav className="space-y-1">
          <div className="flex items-center gap-3 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700">
            <LayoutDashboard size={18} />
            Overview
          </div>

          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600">
            <Users size={18} />
            User management
          </div>

          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600">
            <Activity size={18} />
            System activity
          </div>
        </nav>

        <div className="absolute bottom-6 left-5 right-5 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-3">

            <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {user?.full_name
                .split(' ')
                .map((x) => x[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {user?.full_name}
              </p>
              <p className="text-xs text-slate-500">
                Administrator
              </p>
            </div>

            <button
              onClick={signOut}
              title="Sign out"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <LogOut size={17} />
            </button>

          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:pl-64">

        <header className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <p className="text-sm text-slate-500">
              CareerFlow /
              <span className="font-medium text-slate-800">
                {' '}Administration
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">
              Signed in as Admin
            </span>

            <button
              onClick={signOut}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
              title="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

          {/* Page heading */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

            <div>
              <p className="mb-2 text-sm font-semibold text-indigo-600">
                ADMIN CONTROL PANEL
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Platform overview
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage CareerFlow accounts and access permissions.
              </p>
            </div>

            <button
              onClick={() => void loadUsers()}
              disabled={loading}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh users
            </button>

          </div>

          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {statCards.map(({ label, value, icon: Icon }) => (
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

                <p className="mt-4 text-3xl font-bold text-slate-900">
                  {loading ? '—' : value}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Live account records
                </p>
              </article>
            ))}

          </section>

          {/* User management */}
          <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="font-bold text-slate-900">
                  User management
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  View accounts, assign roles and control account access.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">

                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-3 text-slate-400"
                  />

                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search name or email"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 sm:w-56"
                  />
                </div>

                <select
                  value={roleFilter}
                  onChange={(e) =>
                    setRoleFilter(e.target.value as RoleFilter)
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="all">All roles</option>
                  <option value="student">Student</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="tpo">TPO</option>
                  <option value="admin">Admin</option>
                </select>

              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="m-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {error}
              </div>
            )}

            {notice && (
              <div className="m-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {notice}
              </div>
            )}

            <div className="overflow-x-auto">

              <table className="w-full min-w-[760px] text-left text-sm">

                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        Loading user accounts…
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        No matching users found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/70"
                      >

                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">
                            {item.full_name}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-500">
                            {item.email}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <select
                            disabled={
                              busyId === item.id ||
                              item.id === user?.id
                            }
                            value={item.role}
                            onChange={(e) =>
                              void changeRole(
                                item,
                                e.target.value as AdminUser['role']
                              )
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:bg-slate-100"
                          >
                            <option value="student">Student</option>
                            <option value="recruiter">Recruiter</option>
                            <option value="tpo">TPO</option>
                            <option value="admin">Admin</option>
                          </select>

                          {item.id === user?.id && (
                            <p className="mt-1 text-[10px] text-slate-400">
                              Current account
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              item.is_active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {item.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-500">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString()
                            : '—'}
                        </td>

                        <td className="px-5 py-4">
                          <button
                            disabled={
                              busyId === item.id ||
                              item.id === user?.id
                            }
                            onClick={() => void toggleStatus(item)}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                              item.is_active
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {item.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>
              </table>

            </div>

            <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              Showing {filtered.length} of {users.length} loaded accounts.
              API currently returns at most 200 users.
            </div>

          </section>

          <p className="mt-8 text-center text-xs text-slate-400">
            CareerFlow · Administrator workspace
          </p>

        </div>
      </main>
    </div>
  )
}
