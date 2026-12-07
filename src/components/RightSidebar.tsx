import React, { useState } from 'react';
import { Check, Clock, X } from 'lucide-react';
import { BusinessProfile, NewsItem } from '../types/nexora';
import { Avatar } from './Avatar';

interface RightSidebarProps {
  news: NewsItem[];
  recommendedProfiles: BusinessProfile[];
  onToggleConnect: (profileId: string) => void;
  onSelectProfile: (profile: BusinessProfile) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  news,
  recommendedProfiles,
  onToggleConnect,
  onSelectProfile,
}) => {
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  return (
    <>
      <aside aria-label="Industry News and Recommendations" className="nexora-right-rail space-y-5">
        {/* Industry News Card */}
        <section className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="text-[16px] font-semibold text-slate-900">Industry News</h3>

          <ul className="mt-4 divide-y divide-slate-100">
            {news.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setSelectedNews(item)}
                  className="w-full text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md"
                >
                  <p className="text-[13.5px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                    {item.headline}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-slate-500">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums">{item.timestamp}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Recommended For You Card */}
        <section className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="text-[16px] font-semibold text-slate-900">Recommended For You</h3>

          <ul className="mt-4 divide-y divide-slate-100">
            {recommendedProfiles.map((profile) => {
              const status = profile.connectionStatus;
              return (
                <li
                  key={profile.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProfile(profile)}
                    className="flex items-center gap-3 min-w-0 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg"
                  >
                    <Avatar
                      src={profile.avatarUrl}
                      alt={profile.name}
                      initials={profile.initials}
                      tone={profile.avatarTone}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                        {profile.name}
                      </p>
                      <p className="text-[11.5px] text-slate-500 truncate">
                        <span className="font-mono-nums">{profile.mutualConnections}</span> Mutual
                        Connections
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleConnect(profile.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      status === 'none'
                        ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                        : status === 'pending'
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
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
                </li>
              );
            })}
          </ul>
        </section>
      </aside>

      {/* Editorial News Reader Modal */}
      {selectedNews && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          onClick={() => setSelectedNews(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <span className="font-medium text-blue-600">{selectedNews.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-nums">{selectedNews.timestamp}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-nums">{selectedNews.readers}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label="Close news brief"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3
              id="news-modal-title"
              className="mt-3 text-lg font-semibold text-slate-900 leading-snug text-balance"
            >
              {selectedNews.headline}
            </h3>

            <p className="mt-3 text-[14.5px] text-slate-700 leading-relaxed">
              {selectedNews.summary}
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500">Executive Takeaway</p>
              <p className="mt-1 text-[13.5px] text-slate-800 leading-relaxed">
                {selectedNews.keyTakeaway}
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
