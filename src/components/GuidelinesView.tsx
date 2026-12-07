import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { COMMUNITY_GUIDELINES } from '../data/nexoraData';

interface GuidelinesViewProps {
  onAcknowledge: () => void;
  acknowledged: boolean;
}

export const GuidelinesView: React.FC<GuidelinesViewProps> = ({
  onAcknowledge,
  acknowledged,
}) => {
  const [reportCategory, setReportCategory] = useState('Profile Authenticity');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    setReportSubmitted(true);
    setReportDetails('');
  };

  return (
    <section aria-label="Website Guidelines and Community Standards" className="space-y-6">
      {/* Editorial Header Banner */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="h-2 nexora-banner-gradient" />
        <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-600">NEXORA Governance</p>
            <h1 className="mt-1 text-[24px] font-semibold text-slate-900 tracking-tight text-balance">
              Website Guidelines & Community Standards
            </h1>
            <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
              NEXORA is built for trustworthy corporate collaboration. Every member agrees to uphold
              professional etiquette, verified identity standards, spam-free discourse, and rigorous
              data privacy across all networking interactions.
            </p>
          </div>

          <div className="shrink-0">
            {acknowledged ? (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold whitespace-nowrap">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Standards Acknowledged</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onAcknowledge}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Acknowledge Guidelines</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Four Required Community Standards Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {COMMUNITY_GUIDELINES.map((section) => (
          <article key={section.number} className="bg-white rounded-2xl p-6 shadow-sm flex flex-col">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono-nums text-sm font-semibold text-blue-600">
                {section.number}
              </span>
              <h2 className="text-[17px] font-semibold text-slate-900 leading-snug">
                {section.title}
              </h2>
            </div>

            <p className="mt-2.5 text-[13.5px] text-slate-600 leading-relaxed">{section.summary}</p>

            <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-[13.5px] text-slate-700 leading-relaxed flex-1">
              {section.rules.map((rule, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      {/* Trust & Safety Reporting Card */}
      <div className="bg-white rounded-2xl p-6 md:p-7 shadow-sm">
        <h2 className="text-[17px] font-semibold text-slate-900">
          Report a Policy Concern or Verification Request
        </h2>
        <p className="mt-1 text-[13.5px] text-slate-600">
          Flag suspicious accounts, misleading job listings, or spam posts for our moderation team.
        </p>

        {reportSubmitted ? (
          <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-emerald-900 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>Your report has been logged for Community Trust review.</span>
            </div>
            <button
              type="button"
              onClick={() => setReportSubmitted(false)}
              className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer self-start sm:self-auto"
            >
              Submit another
            </button>
          </div>
        ) : (
          <form onSubmit={handleReportSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="report-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Policy Category
              </label>
              <select
                id="report-category"
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500"
              >
                <option>Professional Conduct</option>
                <option>Profile Authenticity</option>
                <option>Content & Anti-Spam</option>
                <option>Data Privacy & Security</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="report-details" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Concern Details
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="report-details"
                  type="text"
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Describe the profile, post, or issue..."
                  className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={!reportDetails.trim()}
                  className="h-10 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
