import React, { useState } from 'react';
import { Check, Clock, Mail, MapPin, UserPlus } from 'lucide-react';
import { BusinessProfile, IndustryCategory } from '../types/nexora';
import { Avatar } from './Avatar';

interface NetworkViewProps {
  profiles: BusinessProfile[];
  connectionCount: number;
  searchQuery: string;
  onToggleConnect: (profileId: string) => void;
  onSelectProfile: (profile: BusinessProfile) => void;
  onMessageProfile: (profile: BusinessProfile) => void;
  onClearSearch: () => void;
}

const CATEGORIES: IndustryCategory[] = ['All', 'Tech & SaaS', 'Finance', 'Marketing', 'Leadership'];

export const NetworkView: React.FC<NetworkViewProps> = ({
  profiles,
  connectionCount,
  searchQuery,
  onToggleConnect,
  onSelectProfile,
  onMessageProfile,
  onClearSearch,
}) => {
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryCategory>('All');

  const filtered = profiles.filter((p) => {
    const matchesCategory = selectedIndustry === 'All' || p.industry === selectedIndustry;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.designation.toLowerCase().includes(q) ||
      p.company.toLowerCase().includes(q) ||
      p.industry.toLowerCase().includes(q) ||
      p.skills.some((s) => s.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  return (
    <section aria-label="My Network and Business Profiles Directory" className="space-y-6">
      {/* Header Summary & Industry Filter Bar */}
      <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold text-slate-900 tracking-tight text-balance">
            My Network & Business Directory
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-600">
            <span className="font-mono-nums font-semibold text-slate-900">{connectionCount}</span>{' '}
            active connections · Click any executive profile to inspect experience, skills, and company details.
          </p>
        </div>

        {/* Interactive Segmented Industry Filter */}
        <div
          role="tablist"
          aria-label="Filter business profiles by industry"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto"
        >
          {CATEGORIES.map((category) => {
            const active = selectedIndustry === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedIndustry(category)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
          <p className="text-[15px] font-semibold text-slate-900">No matching business profiles</p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust your industry filter or search terms to explore all professionals.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedIndustry('All');
              onClearSearch();
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Show All Profiles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((profile) => {
            const status = profile.connectionStatus;
            return (
              <article
                key={profile.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div className="h-16 nexora-banner-gradient" />

                <div className="px-5 pb-5 flex-1 flex flex-col">
                  <div className="-mt-8 flex items-end justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProfile(profile)}
                      className="rounded-full p-1 bg-white shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                      <Avatar
                        src={profile.avatarUrl}
                        alt={profile.name}
                        initials={profile.initials}
                        tone={profile.avatarTone}
                        size="lg"
                      />
                    </button>

                    <span className="text-[11.5px] font-medium text-slate-500 pb-1">
                      {profile.industry}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProfile(profile)}
                    className="mt-3 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md"
                  >
                    <h2 className="text-[16px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {profile.name}
                    </h2>
                    <p className="mt-0.5 text-[13px] font-medium text-slate-700">
                      {profile.designation}
                    </p>
                    <p className="text-[12.5px] text-slate-500">{profile.company}</p>
                  </button>

                  <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{profile.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums whitespace-nowrap">
                      {profile.mutualConnections} mutual
                    </span>
                  </div>

                  {/* Unboxed Skills Metadata */}
                  <p className="mt-3 text-xs text-slate-600 leading-relaxed line-clamp-2 flex-1">
                    {profile.skills.slice(0, 3).join(' · ')}
                  </p>

                  {/* Action Row */}
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleConnect(profile.id)}
                      className={`flex-1 h-9 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        status === 'none'
                          ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                          : status === 'pending'
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {status === 'none' && <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />}
                      {status === 'pending' && <Clock className="w-3.5 h-3.5" aria-hidden="true" />}
                      {status === 'connected' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>
                        {status === 'none'
                          ? 'Connect'
                          : status === 'pending'
                          ? 'Pending'
                          : 'Connected'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onMessageProfile(profile)}
                      className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Message</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
