import React, { useState } from 'react';
import { Bookmark, Building2, CheckCircle2, MapPin, Plus, X } from 'lucide-react';
import { JobListing, UserProfile } from '../types/nexora';

interface JobsViewProps {
  user: UserProfile;
  jobs: JobListing[];
  searchQuery: string;
  onApplyJob: (jobId: string, note: string) => void;
  onToggleSaveJob: (jobId: string) => void;
  onCreateJob: (payload: Omit<JobListing, 'id' | 'postedAt' | 'applied' | 'saved'>) => void;
  onClearSearch: () => void;
}

type WorkModeFilter = 'All' | 'Hybrid' | 'On-site' | 'Remote';
type JobsTab = 'all' | 'saved' | 'applied';
type SalaryFilter = 'all' | '20' | '30';

export const JobsView: React.FC<JobsViewProps> = ({
  user,
  jobs,
  searchQuery,
  onApplyJob,
  onToggleSaveJob,
  onCreateJob,
  onClearSearch,
}) => {
  const [jobsTab, setJobsTab] = useState<JobsTab>('all');
  const [workMode, setWorkMode] = useState<WorkModeFilter>('All');
  const [salaryFilter, setSalaryFilter] = useState<SalaryFilter>('all');
  const [applyingJob, setApplyingJob] = useState<JobListing | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [postJobOpen, setPostJobOpen] = useState(false);

  // Post a Job modal fields
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState(user.company);
  const [newLocation, setNewLocation] = useState('Bengaluru, Karnataka');
  const [newWorkMode, setNewWorkMode] = useState<'Hybrid' | 'On-site' | 'Remote'>('Hybrid');
  const [newSalary, setNewSalary] = useState('₹24 – 34 LPA');
  const [newMinLpa, setNewMinLpa] = useState('24');
  const [newExp, setNewExp] = useState('4–7 yrs');
  const [newDept, setNewDept] = useState('Product & Strategy');
  const [newDesc, setNewDesc] = useState('');

  const savedCount = jobs.filter((j) => j.saved).length;
  const appliedCount = jobs.filter((j) => j.applied).length;

  const filteredJobs = jobs.filter((job) => {
    const matchesTab =
      jobsTab === 'all' ? true : jobsTab === 'saved' ? job.saved : job.applied;
    const matchesMode = workMode === 'All' || job.workMode === workMode;
    const matchesSalary =
      salaryFilter === 'all' ? true : job.minSalaryLpa >= Number(salaryFilter);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q) ||
      job.department.toLowerCase().includes(q);
    return matchesTab && matchesMode && matchesSalary && matchesSearch;
  });

  const handleConfirmApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    onApplyJob(applyingJob.id, coverNote.trim());
    setApplyingJob(null);
    setCoverNote('');
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;
    onCreateJob({
      title: newTitle.trim(),
      company: newCompany.trim() || user.company,
      location: newLocation.trim() || 'Bengaluru, Karnataka',
      workMode: newWorkMode,
      salaryRange: newSalary.trim() || '₹22 – 30 LPA',
      minSalaryLpa: Math.max(5, Number(newMinLpa) || 22),
      experience: newExp.trim() || '4–6 yrs',
      department: newDept.trim() || 'Corporate Strategy',
      description: newDesc.trim(),
      requirements: [
        'Proven track record delivering measurable business outcomes',
        'Strong cross-functional collaboration with leadership teams',
        'Clear analytical thinking and executive communication',
      ],
    });
    setNewTitle('');
    setNewDesc('');
    setPostJobOpen(false);
    setJobsTab('all');
  };

  return (
    <section aria-label="Corporate Job Openings" className="space-y-6">
      {/* Jobs Header, Tabs & Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-semibold text-slate-900 tracking-tight text-balance">
              Corporate Job Openings
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-600">
              Curated leadership, product, fintech, and engineering roles with transparent ₹ LPA compensation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Job list categories"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
            >
              {(
                [
                  { id: 'all', label: `All (${jobs.length})` },
                  { id: 'saved', label: `Saved (${savedCount})` },
                  { id: 'applied', label: `Applied (${appliedCount})` },
                ] as { id: JobsTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={jobsTab === tab.id}
                  onClick={() => setJobsTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    jobsTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPostJobOpen(true)}
              className="h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Post a Job</span>
            </button>
          </div>
        </div>

        {/* Work Mode & Salary Filter Strip */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-xs font-medium text-slate-500 mr-1">Work Mode:</span>
            {(['All', 'Hybrid', 'On-site', 'Remote'] as WorkModeFilter[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setWorkMode(mode)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  workMode === mode
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'All' ? 'Any' : mode}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1">Compensation:</span>
            {(
              [
                { id: 'all', label: 'All' },
                { id: '20', label: '₹20+ LPA' },
                { id: '30', label: '₹30+ LPA' },
              ] as { id: SalaryFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSalaryFilter(opt.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer font-mono-nums ${
                  salaryFilter === opt.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Job Cards List */}
      {filteredJobs.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
          <p className="text-[15px] font-semibold text-slate-900">No job openings found</p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust your work mode, salary filter, or tab selection to view all openings.
          </p>
          <button
            type="button"
            onClick={() => {
              setJobsTab('all');
              setWorkMode('All');
              setSalaryFilter('all');
              onClearSearch();
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            View All Openings
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <article key={job.id} className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-600">{job.department}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.workMode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums">{job.experience}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums">Posted {job.postedAt}</span>
                  </div>

                  <h2 className="text-[18px] font-semibold text-slate-900 leading-snug">
                    {job.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                      <Building2 className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      {job.company}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      {job.location}
                    </span>
                  </div>
                </div>

                {/* Compensation & Primary Apply Action */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
                  <div className="text-left md:text-right">
                    <p className="text-[11px] font-medium text-slate-500">Compensation</p>
                    <p className="text-[16px] font-semibold text-slate-900 font-mono-nums">
                      {job.salaryRange}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleSaveJob(job.id)}
                      aria-label={job.saved ? `Unsave ${job.title}` : `Save ${job.title}`}
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        job.saved
                          ? 'border-blue-200 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${job.saved ? 'fill-blue-600' : ''}`} />
                    </button>

                    {job.applied ? (
                      <span className="h-9 px-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setApplyingJob(job)}
                        className="h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Apply Now
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-4 text-[14px] text-slate-700 leading-relaxed max-w-3xl">
                {job.description}
              </p>

              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 mb-2">Key Requirements</p>
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[13px] text-slate-700">
                  {job.requirements.map((req, idx) => (
                    <li key={idx} className="leading-snug">
                      <span className="font-mono-nums text-blue-600 font-semibold mr-1.5">
                        0{idx + 1}.
                      </span>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Quick Apply Confirmation Modal */}
      {applyingJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-modal-title"
          onClick={() => setApplyingJob(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-blue-600">NEXORA Fast Apply</p>
                <h3
                  id="apply-modal-title"
                  className="mt-1 text-[17px] font-semibold text-slate-900 leading-snug"
                >
                  {applyingJob.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {applyingJob.company} · {applyingJob.salaryRange}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyingJob(null)}
                aria-label="Close application dialog"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmApply} className="mt-4 space-y-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-3 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">{user.name}</p>
                <p className="text-slate-600 mt-0.5">{user.designation}</p>
                <p className="text-slate-500 mt-1">
                  Your verified NEXORA profile and work history will be shared with {applyingJob.company}.
                </p>
              </div>

              <div>
                <label
                  htmlFor="cover-note"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Short note to hiring team (optional)
                </label>
                <textarea
                  id="cover-note"
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Highlight relevant experience or availability..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyingJob(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post a New Corporate Job Modal */}
      {postJobOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-job-title"
          onClick={() => setPostJobOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="post-job-title" className="text-[18px] font-semibold text-slate-900">
                Post a Corporate Job Opening
              </h2>
              <button
                type="button"
                onClick={() => setPostJobOpen(false)}
                aria-label="Close post job modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="job-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Role Title
                </label>
                <input
                  id="job-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Principal Product Designer — Enterprise Cloud"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-company" className="block text-xs font-semibold text-slate-700 mb-1">
                    Company
                  </label>
                  <input
                    id="job-company"
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="job-dept" className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <input
                    id="job-dept"
                    type="text"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-location" className="block text-xs font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    id="job-location"
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="job-mode" className="block text-xs font-semibold text-slate-700 mb-1">
                    Work Mode
                  </label>
                  <select
                    id="job-mode"
                    value={newWorkMode}
                    onChange={(e) =>
                      setNewWorkMode(e.target.value as 'Hybrid' | 'On-site' | 'Remote')
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="job-salary" className="block text-xs font-semibold text-slate-700 mb-1">
                    Salary Label
                  </label>
                  <input
                    id="job-salary"
                    type="text"
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="job-minlpa" className="block text-xs font-semibold text-slate-700 mb-1">
                    Min ₹ LPA
                  </label>
                  <input
                    id="job-minlpa"
                    type="number"
                    min={5}
                    max={150}
                    value={newMinLpa}
                    onChange={(e) => setNewMinLpa(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="job-exp" className="block text-xs font-semibold text-slate-700 mb-1">
                    Experience
                  </label>
                  <input
                    id="job-exp"
                    type="text"
                    value={newExp}
                    onChange={(e) => setNewExp(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="job-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Role Overview
                </label>
                <textarea
                  id="job-desc"
                  rows={3}
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe team mission, core responsibilities, and impact..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPostJobOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Publish Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
