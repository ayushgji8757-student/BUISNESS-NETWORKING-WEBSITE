import React, { useState } from 'react';
import { Bookmark, Building2, CheckCircle2, MapPin, X } from 'lucide-react';
import { JobListing } from '../types/nexora';
import { CURRENT_USER } from '../data/nexoraData';

interface JobsViewProps {
  jobs: JobListing[];
  searchQuery: string;
  onApplyJob: (jobId: string, note: string) => void;
  onToggleSaveJob: (jobId: string) => void;
  onClearSearch: () => void;
}

type WorkModeFilter = 'All' | 'Hybrid' | 'On-site' | 'Remote';

export const JobsView: React.FC<JobsViewProps> = ({
  jobs,
  searchQuery,
  onApplyJob,
  onToggleSaveJob,
  onClearSearch,
}) => {
  const [workMode, setWorkMode] = useState<WorkModeFilter>('All');
  const [applyingJob, setApplyingJob] = useState<JobListing | null>(null);
  const [coverNote, setCoverNote] = useState('');

  const filteredJobs = jobs.filter((job) => {
    const matchesMode = workMode === 'All' || job.workMode === workMode;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q) ||
      job.department.toLowerCase().includes(q);
    return matchesMode && matchesSearch;
  });

  const handleConfirmApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    onApplyJob(applyingJob.id, coverNote.trim());
    setApplyingJob(null);
    setCoverNote('');
  };

  return (
    <section aria-label="Corporate Job Openings" className="space-y-6">
      {/* Jobs Header & Work Mode Filter */}
      <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold text-slate-900 tracking-tight text-balance">
            Corporate Job Openings
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-600">
            Curated leadership, product, fintech, and engineering opportunities with transparent ₹ LPA compensation bands.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter jobs by work mode"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start lg:self-auto"
        >
          {(['All', 'Hybrid', 'On-site', 'Remote'] as WorkModeFilter[]).map((mode) => {
            const active = workMode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setWorkMode(mode)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'All' ? 'All Roles' : mode}
              </button>
            );
          })}
        </div>
      </div>

      {/* Job Cards List */}
      {filteredJobs.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
          <p className="text-[15px] font-semibold text-slate-900">No job openings found</p>
          <p className="mt-1 text-xs text-slate-500">
            Try switching the work mode filter or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setWorkMode('All');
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
                <p className="font-semibold text-slate-900">{CURRENT_USER.name}</p>
                <p className="text-slate-600 mt-0.5">{CURRENT_USER.designation}</p>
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
    </section>
  );
};
