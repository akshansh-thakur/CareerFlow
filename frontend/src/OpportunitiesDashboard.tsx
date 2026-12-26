import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Filter,
  MapPin,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Users,
  X,
} from 'lucide-react'

import { useAuth } from './auth/AuthContext'
import {
  createOpportunity,
  getOpportunities,
  updateOpportunity,
  updateOpportunityStatus,
  type Opportunity,
  type OpportunityInput,
  type OpportunityStatus,
  type JobType,
  type WorkMode,
} from './lib/opportunities'
import { getApplicants, updateApplicationStatus } from './lib/applications'
import type { Application } from './lib/applications-types'

type FilterStatus = 'all' | OpportunityStatus

const emptyForm: OpportunityInput = {
  company_name: '',
  job_title: '',
  description: '',
  location: '',
  job_type: 'internship',
  work_mode: 'onsite',
  salary_min: null,
  salary_max: null,
  min_cgpa: null,
  eligible_branches: [],
  eligible_passing_years: [],
  required_skills: [],
  application_deadline: '',
}

const inputClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

const labelClass = 'text-sm font-medium text-slate-700'

export default function OpportunitiesDashboard() {
  const { user, token, signOut } = useAuth()

  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<OpportunityInput>(emptyForm)
  const [applicants, setApplicants] = useState<Application[]>([])
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null)
  const [loadingApplicants, setLoadingApplicants] = useState(false)
  const [updatingApplication, setUpdatingApplication] = useState<string | null>(null)

  const isTPO = user?.role === 'tpo' || user?.role === 'admin'

  function canManageOpportunity(item: Opportunity) {
    return isTPO || item.created_by === user?.id
  }

  const loadOpportunities = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const data = await getOpportunities(token)
      setOpportunities(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load opportunities.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    void loadOpportunities()
  }, [loadOpportunities])

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim()

    return opportunities.filter((item) => {
      const matchesSearch =
        !query ||
        item.company_name.toLowerCase().includes(query) ||
        item.job_title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [opportunities, search, statusFilter])

  const stats = useMemo(
    () => ({
      total: opportunities.length,
      open: opportunities.filter((item) => item.status === 'open').length,
      draft: opportunities.filter((item) => item.status === 'draft').length,
      closed: opportunities.filter((item) => item.status === 'closed').length,
    }),
    [opportunities],
  )

  function updateField<K extends keyof OpportunityInput>(
    field: K,
    value: OpportunityInput[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function openCreateForm() {
    setEditingId(null)
    setForm(emptyForm)
    setMessage('')
    setError('')
    setShowForm(true)
  }

  function openEditForm(item: Opportunity) {
    setEditingId(item.id)

    setForm({
      company_name: item.company_name,
      job_title: item.job_title,
      description: item.description,
      location: item.location ?? '',
      job_type: item.job_type,
      work_mode: item.work_mode,
      salary_min: item.salary_min,
      salary_max: item.salary_max,
      min_cgpa: item.min_cgpa,
      eligible_branches: item.eligible_branches ?? [],
      eligible_passing_years: item.eligible_passing_years ?? [],
      required_skills: item.required_skills ?? [],
      application_deadline: item.application_deadline.slice(0, 10),
    })

    setMessage('')
    setError('')
    setShowForm(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token) return

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const payload: OpportunityInput = {
        ...form,
        application_deadline: new Date(
          `${form.application_deadline}T23:59:00`,
        ).toISOString(),
      }

      if (editingId) {
        await updateOpportunity(token, editingId, payload)
        setMessage('Opportunity updated successfully.')
      } else {
        await createOpportunity(token, payload)
        setMessage('Opportunity created successfully as a draft.')
      }

      setShowForm(false)
      setEditingId(null)
      setForm(emptyForm)
      await loadOpportunities()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save opportunity.')
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(
    id: string,
    status: OpportunityStatus,
  ) {
    if (!token) return

    setError('')
    setMessage('')

    try {
      await updateOpportunityStatus(token, id, status)
      setMessage(`Opportunity status changed to ${status}.`)
      await loadOpportunities()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.')
    }
  }

  async function openApplicants(item: Opportunity) {
    if (!token || !canManageOpportunity(item)) return

    setSelectedOpportunity(item)
    setApplicants([])
    setError('')
    setLoadingApplicants(true)

    try {
      const data = await getApplicants(token, item.id)
      setApplicants(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load applicants.')
    } finally {
      setLoadingApplicants(false)
    }
  }

  async function changeApplicantStatus(
    applicationId: string,
    status: 'shortlisted' | 'rejected' | 'selected',
  ) {
    if (!token) return

    setUpdatingApplication(applicationId)
    setError('')
    setMessage('')

    try {
      await updateApplicationStatus(token, applicationId, status)
      setApplicants((current) =>
        current.map((application) =>
          application.id === applicationId
            ? { ...application, status }
            : application,
        ),
      )
      setMessage(`Applicant status updated to ${status}.`)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update applicant status.',
      )
    } finally {
      setUpdatingApplication(null)
    }
  }

  function parseList(value: string) {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }

  const initials = user?.full_name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
              <BriefcaseBusiness size={21} />
            </div>
            <div>
              <p className="font-bold text-slate-900">CareerFlow</p>
              <p className="text-xs text-slate-500">
                Opportunity management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.full_name}</p>
              <p className="text-xs text-slate-500">
                {isTPO ? 'Placement Officer' : 'Recruiter'}
              </p>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {initials || 'CF'}
            </div>
            <button
              onClick={signOut}
              title="Sign out"
              aria-label="Sign out"
              className="ml-1 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-indigo-600">
              RECRUITMENT WORKSPACE
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Placement opportunities
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create and manage jobs and internship opportunities.
            </p>
          </div>

          <button
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus size={17} />
            Create opportunity
          </button>
        </div>

        {message && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total opportunities', value: stats.total, icon: BriefcaseBusiness },
            { label: 'Open opportunities', value: stats.open, icon: CheckCircle2 },
            { label: 'Drafts', value: stats.draft, icon: Clock3 },
            { label: 'Closed', value: stats.closed, icon: X },
          ].map(({ label, value, icon: Icon }) => (
            <article
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
            </article>
          ))}
        </section>

        <section className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
              placeholder="Search company, role or location..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={17} className="text-slate-400" />
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as FilterStatus)
              }
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>

            <button
              onClick={() => void loadOpportunities()}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </section>

        {showForm && (
          <section className="mb-7 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId ? 'Edit opportunity' : 'Create opportunity'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Complete the posting information below.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Company name *</label>
                  <input
                    required
                    maxLength={150}
                    className={inputClass}
                    value={form.company_name}
                    onChange={(e) => updateField('company_name', e.target.value)}
                    placeholder="Company name"
                  />
                </div>

                <div>
                  <label className={labelClass}>Job title *</label>
                  <input
                    required
                    maxLength={200}
                    className={inputClass}
                    value={form.job_title}
                    onChange={(e) => updateField('job_title', e.target.value)}
                    placeholder="Software Engineer Intern"
                  />
                </div>

                <div>
                  <label className={labelClass}>Job type *</label>
                  <select
                    required
                    className={inputClass}
                    value={form.job_type}
                    onChange={(e) =>
                      updateField('job_type', e.target.value as JobType)
                    }
                  >
                    <option value="internship">Internship</option>
                    <option value="full_time">Full time</option>
                    <option value="part_time">Part time</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Work mode *</label>
                  <select
                    required
                    className={inputClass}
                    value={form.work_mode}
                    onChange={(e) =>
                      updateField('work_mode', e.target.value as WorkMode)
                    }
                  >
                    <option value="onsite">Onsite</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    className={inputClass}
                    value={form.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    placeholder="Chandigarh"
                  />
                </div>

                <div>
                  <label className={labelClass}>Application deadline *</label>
                  <input
                    required
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    className={inputClass}
                    value={form.application_deadline}
                    onChange={(e) =>
                      updateField('application_deadline', e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Minimum salary (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className={inputClass}
                    value={form.salary_min ?? ''}
                    onChange={(e) =>
                      updateField(
                        'salary_min',
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Maximum salary (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className={inputClass}
                    value={form.salary_max ?? ''}
                    onChange={(e) =>
                      updateField(
                        'salary_max',
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Minimum CGPA</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    className={inputClass}
                    value={form.min_cgpa ?? ''}
                    onChange={(e) =>
                      updateField(
                        'min_cgpa',
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Eligible passing years</label>
                  <input
                    className={inputClass}
                    value={form.eligible_passing_years.join(', ')}
                    onChange={(e) =>
                      updateField(
                        'eligible_passing_years',
                        parseList(e.target.value)
                          .map(Number)
                          .filter((year) => Number.isInteger(year) && year > 1900),
                      )
                    }
                    placeholder="2027, 2028"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Eligible branches</label>
                <input
                  className={inputClass}
                  value={form.eligible_branches.join(', ')}
                  onChange={(e) =>
                    updateField('eligible_branches', parseList(e.target.value))
                  }
                  placeholder="Computer Engineering, IT, ECE"
                />
              </div>

              <div>
                <label className={labelClass}>Required skills</label>
                <input
                  className={inputClass}
                  value={form.required_skills.join(', ')}
                  onChange={(e) =>
                    updateField('required_skills', parseList(e.target.value))
                  }
                  placeholder="Go, React, Docker, PostgreSQL"
                />
              </div>

              <div>
                <label className={labelClass}>Job description *</label>
                <textarea
                  required
                  minLength={10}
                  rows={5}
                  className={inputClass}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe the responsibilities, requirements and selection process..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Save changes'
                      : 'Create draft'}
                </button>
              </div>
            </form>
          </section>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading opportunities...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <BriefcaseBusiness
              size={35}
              className="mx-auto text-slate-300"
            />
            <h3 className="mt-3 font-semibold text-slate-800">
              No opportunities found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create an opportunity or change your search filters.
            </p>
          </div>
        ) : (
          <section className="grid gap-5 lg:grid-cols-2">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Building2 size={21} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {item.job_title}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {item.company_name}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      item.status === 'open'
                        ? 'bg-emerald-50 text-emerald-700'
                        : item.status === 'draft'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} />
                    {item.location || 'Location not specified'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseBusiness size={14} />
                    {item.job_type.replace('_', ' ')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    Deadline: {new Date(item.application_deadline).toLocaleDateString()}
                  </span>
                </div>

                {item.required_skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">
                    Minimum CGPA: {item.min_cgpa ?? 'Not specified'}
                  </p>

                  {canManageOpportunity(item) && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => void openApplicants(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Users size={14} />
                        View applicants
                      </button>
                      <button
                        onClick={() => openEditForm(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <Edit3 size={14} />
                        Edit
                      </button>

                      {item.status !== 'open' && (
                        <button
                          onClick={() => void changeStatus(item.id, 'open')}
                          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Publish
                        </button>
                      )}

                      {item.status === 'open' && (
                        <button
                          onClick={() => void changeStatus(item.id, 'closed')}
                          className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-600"
                        >
                          Close
                        </button>
                      )}

                      {item.status === 'closed' && (
                        <button
                          onClick={() => void changeStatus(item.id, 'draft')}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Return to draft
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}

        {selectedOpportunity && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    Applicant management
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    {selectedOpportunity.job_title}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {selectedOpportunity.company_name}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOpportunity(null)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                  aria-label="Close applicants"
                >
                  <X size={19} />
                </button>
              </div>

              {loadingApplicants ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading applicants...
                </div>
              ) : applicants.length === 0 ? (
                <div className="rounded-xl border border-slate-200 py-12 text-center">
                  <Users size={35} className="mx-auto text-slate-300" />
                  <h3 className="mt-3 font-semibold text-slate-800">
                    No applicants yet
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Applications will appear here when students apply.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-800">
                    Applicants ({applicants.length})
                  </h3>

                  {applicants.map((applicant) => (
                    <article
                      key={applicant.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <h4 className="font-semibold text-slate-900">
                            {applicant.student_name}
                          </h4>
                          <p className="mt-1 text-sm text-slate-500">
                            {applicant.student_email}
                          </p>
                          <p className="mt-2 text-xs text-slate-400">
                            Applied: {new Date(applicant.applied_at).toLocaleDateString()}
                          </p>
                          <span
                            className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              applicant.status === 'shortlisted'
                                ? 'bg-blue-50 text-blue-700'
                                : applicant.status === 'selected'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : applicant.status === 'rejected'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {applicant.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            disabled={updatingApplication === applicant.id || applicant.status === 'shortlisted'}
                            onClick={() => void changeApplicantStatus(applicant.id, 'shortlisted')}
                            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Shortlist
                          </button>
                          <button
                            disabled={updatingApplication === applicant.id || applicant.status === 'selected'}
                            onClick={() => void changeApplicantStatus(applicant.id, 'selected')}
                            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Select
                          </button>
                          <button
                            disabled={updatingApplication === applicant.id || applicant.status === 'rejected'}
                            onClick={() => void changeApplicantStatus(applicant.id, 'rejected')}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </div>

                      {updatingApplication === applicant.id && (
                        <p className="mt-3 text-xs text-indigo-600">
                          Updating application status...
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
                <button
                  onClick={() => setSelectedOpportunity(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-400">
          CareerFlow · Integrated Campus Placement & Recruitment Platform
        </p>
      </main>
    </div>
  )
}