import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  Code2,
  FileText,
  Github,
  GraduationCap,
  LayoutDashboard,
  Linkedin,
  LogOut,
  Save,
  UserRound,
  X,
} from 'lucide-react'

import { useAuth } from './auth/AuthContext'
import StudentOpportunities from './StudentOpportunities'
import {
  getStudentProfile,
  saveStudentProfile,
  type StudentProfile,
  type StudentProfileInput,
} from './lib/student'

const emptyProfile: StudentProfileInput = {
  enrollment_number: '',
  branch: '',
  semester: null,
  cgpa: null,
  passing_year: null,
  phone: '',
  skills: [],
  github_url: '',
  linkedin_url: '',
  resume_url: '',
}

const inputClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

const labelClass = 'text-sm font-medium text-slate-700'

export default function StudentDashboard() {
  const { user, token, signOut } = useAuth()

  const [profile, setProfile] = useState<StudentProfileInput>(emptyProfile)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [skillInput, setSkillInput] = useState('')
  const [activeView, setActiveView] = useState<'profile' | 'opportunities'>('profile')

  useEffect(() => {
    if (!token) return

    let active = true

    getStudentProfile(token)
      .then((data) => {
        if (!active) return

        setProfile({
          enrollment_number: data.enrollment_number ?? '',
          branch: data.branch ?? '',
          semester: data.semester ?? null,
          cgpa: data.cgpa ?? null,
          passing_year: data.passing_year ?? null,
          phone: data.phone ?? '',
          skills: data.skills ?? [],
          github_url: data.github_url ?? '',
          linkedin_url: data.linkedin_url ?? '',
          resume_url: data.resume_url ?? '',
        })
      })
      .catch((err: Error) => {
        if (!active) return
        setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  const completion = useMemo(() => {
    const fields = [
      profile.enrollment_number,
      profile.branch,
      profile.semester,
      profile.cgpa,
      profile.passing_year,
      profile.phone,
      profile.skills.length > 0,
      profile.github_url,
      profile.linkedin_url,
      profile.resume_url,
    ]

    const completed = fields.filter((value) =>
      typeof value === 'boolean'
        ? value
        : value !== null && value !== '',
    ).length

    return Math.round((completed / fields.length) * 100)
  }, [profile])

  function updateField<K extends keyof StudentProfileInput>(
    field: K,
    value: StudentProfileInput[K],
  ) {
    setProfile((current) => ({ ...current, [field]: value }))
    setMessage('')
  }

  function addSkill() {
    const skill = skillInput.trim()

    if (!skill) return

    if (
      profile.skills.some(
        (existing) => existing.toLowerCase() === skill.toLowerCase(),
      )
    ) {
      setSkillInput('')
      return
    }

    updateField('skills', [...profile.skills, skill])
    setSkillInput('')
  }

  function removeSkill(skillToRemove: string) {
    updateField(
      'skills',
      profile.skills.filter((skill) => skill !== skillToRemove),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token) return

    setSaving(true)
    setError('')
    setMessage('')

    try {
      await saveStudentProfile(token, profile)
      setMessage('Your student profile has been saved successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.')
    } finally {
      setSaving(false)
    }
  }

  const initials =
    user?.full_name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? 'ST'

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">
        Loading your student profile...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-5 py-6 lg:block">
        <div className="mb-10 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
            <GraduationCap size={22} />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">CareerFlow</p>
            <p className="text-xs text-slate-500">Student portal</p>
          </div>
        </div>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">
          <a
            href="#overview"
            className="flex items-center gap-3 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700"
          >
            <LayoutDashboard size={18} />
            Overview
          </a>
          <a
            href="#personal"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <UserRound size={18} />
            Personal details
          </a>
          <a
            href="#academics"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <BookOpen size={18} />
            Academic details
          </a>
          <a
            href="#skills"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <Code2 size={18} />
            Skills
          </a>
          <a
            href="#career"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <FileText size={18} />
            Career profile
          </a>
          <button
            type="button"
            onClick={() => setActiveView('opportunities')}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${
              activeView === 'opportunities'
                ? 'bg-indigo-50 font-semibold text-indigo-700'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BriefcaseBusiness size={18} />
            Opportunities
          </button>
        </nav>

        <div className="absolute bottom-6 left-5 right-5 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.full_name}</p>
              <p className="text-xs text-slate-500">Student</p>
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

      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur sm:px-8">
          <p className="text-sm text-slate-500">
            Workspace / <span className="font-medium text-slate-800">Student overview</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:block">
              {user?.email}
            </span>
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

        {activeView === 'opportunities' ? (
          <div className="p-4 sm:p-6">
            <button
              type="button"
              onClick={() => setActiveView('profile')}
              className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Back to student profile
            </button>
            <StudentOpportunities />
          </div>
        ) : (
        <div id="overview" className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold text-indigo-600">
              STUDENT WORKSPACE
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome, {user?.full_name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your academic information and placement profile.
            </p>
          </div>

          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">Profile completion</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Complete your details to build a stronger placement profile.
                </p>
              </div>
              <span className="text-2xl font-bold text-indigo-600">
                {completion}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>
          </section>

          {message && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <span className="flex-1">{error}</span>
              <button
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <section
              id="personal"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  <UserRound size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">Personal details</h2>
                  <p className="text-xs text-slate-500">
                    Your basic contact and enrollment information.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Full name</label>
                  <input className={inputClass} value={user?.full_name ?? ''} disabled />
                </div>
                <div>
                  <label className={labelClass}>Email address</label>
                  <input className={inputClass} value={user?.email ?? ''} disabled />
                </div>
                <div>
                  <label className={labelClass}>Enrollment number</label>
                  <input
                    className={inputClass}
                    value={profile.enrollment_number}
                    onChange={(e) => updateField('enrollment_number', e.target.value)}
                    placeholder="e.g. CCET2024CS001"
                  />
                </div>
                <div>
                  <label className={labelClass}>Phone number</label>
                  <input
                    className={inputClass}
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </section>

            <section
              id="academics"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">Academic details</h2>
                  <p className="text-xs text-slate-500">
                    Your current academic information.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Branch</label>
                  <input
                    className={inputClass}
                    value={profile.branch}
                    onChange={(e) => updateField('branch', e.target.value)}
                    placeholder="e.g. Computer Engineering"
                  />
                </div>
                <div>
                  <label className={labelClass}>Current semester</label>
                  <select
                    className={inputClass}
                    value={profile.semester ?? ''}
                    onChange={(e) =>
                      updateField('semester', e.target.value ? Number(e.target.value) : null)
                    }
                  >
                    <option value="">Select semester</option>
                    {Array.from({ length: 12 }, (_, index) => index + 1).map((semester) => (
                      <option key={semester} value={semester}>
                        Semester {semester}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>CGPA</label>
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    value={profile.cgpa ?? ''}
                    onChange={(e) =>
                      updateField('cgpa', e.target.value ? Number(e.target.value) : null)
                    }
                    placeholder="e.g. 8.50"
                  />
                </div>
                <div>
                  <label className={labelClass}>Expected passing year</label>
                  <input
                    className={inputClass}
                    type="number"
                    min="2000"
                    max="2100"
                    value={profile.passing_year ?? ''}
                    onChange={(e) =>
                      updateField('passing_year', e.target.value ? Number(e.target.value) : null)
                    }
                    placeholder="e.g. 2027"
                  />
                </div>
              </div>
            </section>

            <section
              id="skills"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  <Code2 size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">Technical skills</h2>
                  <p className="text-xs text-slate-500">
                    Add technologies and skills you can demonstrate.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  className={inputClass.replace('mt-1.5 ', '')}
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkill()
                    }
                  }}
                  placeholder="e.g. Go, React, Docker"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="shrink-0 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Add
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded-full hover:text-red-600"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
                {profile.skills.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No skills added yet.
                  </p>
                )}
              </div>
            </section>

            <section
              id="career"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  <FileText size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">Career profile</h2>
                  <p className="text-xs text-slate-500">
                    Add links recruiters can use to review your work.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>
                    <Github className="mr-1 inline" size={15} />
                    GitHub URL
                  </label>
                  <input
                    className={inputClass}
                    type="url"
                    value={profile.github_url}
                    onChange={(e) => updateField('github_url', e.target.value)}
                    placeholder="https://github.com/username"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    <Linkedin className="mr-1 inline" size={15} />
                    LinkedIn URL
                  </label>
                  <input
                    className={inputClass}
                    type="url"
                    value={profile.linkedin_url}
                    onChange={(e) => updateField('linkedin_url', e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                <div>
                  <label className={labelClass}>Resume URL</label>
                  <input
                    className={inputClass}
                    type="url"
                    value={profile.resume_url}
                    onChange={(e) => updateField('resume_url', e.target.value)}
                    placeholder="https://example.com/your-resume.pdf"
                  />
                  <p className="mt-1.5 text-xs text-slate-400">
                    Add a publicly accessible resume link. File uploads will be added separately.
                  </p>
                </div>
              </div>
            </section>

            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setProfile(emptyProfile)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Reset form
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save student profile'}
              </button>
            </div>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            CareerFlow · Integrated Campus Placement & Recruitment Platform
          </p>
        </div>
        )}
      </main>
    </div>
  )
}