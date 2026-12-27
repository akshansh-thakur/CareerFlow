
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  MapPin,
  Search,
  X,
  Clock,
  CheckCircle2,
  Send,
  FileText,
  RefreshCw,
} from 'lucide-react'

import { useAuth } from './auth/AuthContext'
import { getStudentOpportunities } from './lib/student-opportunities'
import {
  applyToOpportunity,
  getMyApplications,
} from './lib/applications'
import type { Application } from './lib/applications-types'
import type { Opportunity } from './lib/opportunities'

type JobTypeFilter = 'all' | 'internship' | 'full_time' | 'part_time' | 'contract'
type WorkModeFilter = 'all' | 'onsite' | 'remote' | 'hybrid'
type PageTab = 'opportunities' | 'applications'

type StudentOpportunitiesProps = {
  onBackToProfile: () => void
}

export default function StudentOpportunities({ onBackToProfile }: StudentOpportunitiesProps) {
  const { user, token } = useAuth()

  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [applying, setApplying] = useState(false)
  const [activeTab, setActiveTab] = useState<PageTab>('opportunities')

  const [search, setSearch] = useState('')
  const [jobType, setJobType] = useState<JobTypeFilter>('all')
  const [workMode, setWorkMode] = useState<WorkModeFilter>('all')
  const [selected, setSelected] = useState<Opportunity | null>(null)

  const loadData = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const [opportunityData, applicationData] = await Promise.all([
        getStudentOpportunities(token),
        getMyApplications(token),
      ])

      setOpportunities(opportunityData)
      setApplications(applicationData)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load placement data.',
      )
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const applicationMap = useMemo(() => {
    return new Map(
      applications.map((application) => [
        application.opportunity_id,
        application,
      ]),
    )
  }, [applications])

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim()

    return opportunities.filter((item) => {
      const matchesSearch =
        !query ||
        item.company_name.toLowerCase().includes(query) ||
        item.job_title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.required_skills.some((skill) =>
          skill.toLowerCase().includes(query),
        )

      const matchesJobType =
        jobType === 'all' || item.job_type === jobType

      const matchesWorkMode =
        workMode === 'all' || item.work_mode === workMode

      return matchesSearch && matchesJobType && matchesWorkMode
    })
  }, [opportunities, search, jobType, workMode])

  const handleApply = async (opportunity: Opportunity) => {
    if (!token) {
      setError('Please log in to apply.')
      return
    }

    if (applicationMap.has(opportunity.id)) {
      setError('You have already applied for this opportunity.')
      return
    }

    setApplying(true)
    setError('')
    setSuccess('')

    try {
      await applyToOpportunity(token, opportunity.id)

      const updatedApplications = await getMyApplications(token)
      setApplications(updatedApplications)

      setSuccess(`Application submitted for ${opportunity.job_title}.`)
      setSelected(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit application.',
      )
    } finally {
      setApplying(false)
    }
  }

  const statusClass = (status: string) => {
    switch (status) {
      case 'shortlisted':
        return 'bg-blue-50 text-blue-700'
      case 'selected':
        return 'bg-emerald-50 text-emerald-700'
      case 'rejected':
        return 'bg-red-50 text-red-700'
      case 'withdrawn':
        return 'bg-slate-100 text-slate-600'
      default:
        return 'bg-amber-50 text-amber-700'
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
              <BriefcaseBusiness size={21} />
            </div>
            <div>
              <p className="font-bold text-slate-900">CareerFlow</p>
              <p className="text-xs text-slate-500">Student placement portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToProfile}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Student profile
            </button>
            <div className="text-right">
              <p className="text-sm font-semibold">{user?.full_name}</p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="mb-7">
          <p className="mb-2 text-sm font-semibold text-indigo-600">
            CAREER OPPORTUNITIES
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Find your next opportunity
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Explore internships and full-time opportunities shared by recruiters.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('opportunities')}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === 'opportunities'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Browse opportunities
          </button>

          <button
            onClick={() => setActiveTab('applications')}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === 'applications'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            My applications ({applications.length})
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 size={17} />
            {success}
          </div>
        )}

        {activeTab === 'opportunities' && (
          <>
            <section className="mb-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search company, role or skill..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <select
                value={jobType}
                onChange={(event) =>
                  setJobType(event.target.value as JobTypeFilter)
                }
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
              >
                <option value="all">All job types</option>
                <option value="internship">Internship</option>
                <option value="full_time">Full time</option>
                <option value="part_time">Part time</option>
                <option value="contract">Contract</option>
              </select>

              <select
                value={workMode}
                onChange={(event) =>
                  setWorkMode(event.target.value as WorkModeFilter)
                }
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
              >
                <option value="all">All work modes</option>
                <option value="onsite">Onsite</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </section>

            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-600">
                {filtered.length} opportunities found
              </p>
              <button
                onClick={() => void loadData()}
                className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Loading opportunities...
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <BriefcaseBusiness
                  size={36}
                  className="mx-auto text-slate-300"
                />
                <h3 className="mt-3 font-semibold">No opportunities found</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <section className="grid gap-5 lg:grid-cols-2">
                {filtered.map((item) => {
                  const application = applicationMap.get(item.id)

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                          <Building2 size={21} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h2 className="font-bold text-slate-900">
                            {item.job_title}
                          </h2>
                          <p className="text-sm text-slate-500">
                            {item.company_name}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            application
                              ? statusClass(application.status)
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {application
                            ? application.status
                            : 'Open'}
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

                        <span className="inline-flex items-center gap-1.5 capitalize">
                          <BriefcaseBusiness size={14} />
                          {item.job_type.replace('_', ' ')}
                        </span>

                        <span className="inline-flex items-center gap-1.5 capitalize">
                          {item.work_mode}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          Deadline:{' '}
                          {new Date(item.application_deadline).toLocaleDateString()}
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

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <p className="text-xs text-slate-500">
                          Minimum CGPA: {item.min_cgpa ?? 'Not specified'}
                        </p>

                        <button
                          onClick={() => setSelected(item)}
                          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          View details
                        </button>
                      </div>
                    </article>
                  )
                })}
              </section>
            )}
          </>
        )}

        {activeTab === 'applications' && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Your application history
              </h2>
              <button
                onClick={() => void loadData()}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Loading applications...
              </div>
            ) : applications.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <FileText size={36} className="mx-auto text-slate-300" />
                <h3 className="mt-3 font-semibold">No applications yet</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Browse opportunities and apply to get started.
                </p>
                <button
                  onClick={() => setActiveTab('opportunities')}
                  className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Browse opportunities
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((application) => (
                  <article
                    key={application.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          {application.job_title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {application.company_name}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass(application.status)}`}
                      >
                        {application.status}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        Applied:{' '}
                        {new Date(application.applied_at).toLocaleDateString()}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FileText size={14} />
                        Application ID: {application.id.slice(0, 8)}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {selected.job_title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selected.company_name}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Location</p>
                <p className="mt-1 text-sm font-semibold">
                  {selected.location || 'Not specified'}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Work mode</p>
                <p className="mt-1 text-sm font-semibold capitalize">
                  {selected.work_mode}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Job type</p>
                <p className="mt-1 text-sm font-semibold capitalize">
                  {selected.job_type.replace('_', ' ')}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Minimum CGPA</p>
                <p className="mt-1 text-sm font-semibold">
                  {selected.min_cgpa ?? 'Not specified'}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-slate-900">Job description</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {selected.description}
              </p>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-slate-900">Eligibility</h3>
              <p className="mt-2 text-sm text-slate-600">
                Branches:{' '}
                {selected.eligible_branches.length
                  ? selected.eligible_branches.join(', ')
                  : 'All branches'}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Passing years:{' '}
                {selected.eligible_passing_years.length
                  ? selected.eligible_passing_years.join(', ')
                  : 'Not specified'}
              </p>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-slate-900">Required skills</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.required_skills.length
                  ? selected.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-700"
                      >
                        {skill}
                      </span>
                    ))
                  : <span className="text-sm text-slate-500">Not specified</span>}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <Clock size={16} />
              Application deadline:{' '}
              {new Date(selected.application_deadline).toLocaleDateString()}
            </div>

            <div className="mt-7 border-t border-slate-100 pt-5">
              {applicationMap.has(selected.id) ? (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 size={18} />
                  You have already applied. Status:{' '}
                  {applicationMap.get(selected.id)?.status}
                </div>
              ) : (
                <button
                  onClick={() => void handleApply(selected)}
                  disabled={applying}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={16} />
                  {applying ? 'Submitting application...' : 'Apply now'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
