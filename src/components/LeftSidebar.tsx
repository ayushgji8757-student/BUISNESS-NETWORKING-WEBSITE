import React from 'react';
import { ArrowLeftRight, Bookmark, Calendar, Settings } from 'lucide-react';
import { ActivityItem, BusinessProfile, NavTab, UserProfile } from '../types/nexora';
import { Avatar } from './Avatar';

interface LeftSidebarProps {
  user: UserProfile;
  connectionCount: number;
  savedPostsCount: number;
  rsvpedEventsCount: number;
  showActivity: boolean;
  profiles: BusinessProfile[];
  activities: ActivityItem[];
  onNavigate: (tab: NavTab) => void;
  onSelectProfile: (profile: BusinessProfile) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  user,
  connectionCount,
  savedPostsCount,
  rsvpedEventsCount,
  showActivity,
  profiles,
  activities,
  onNavigate,
  onSelectProfile,
}) => {
  const stackProfiles = profiles.slice(0, 4);

  return (
    <aside aria-label="User Profile and Recent Activity" className="nexora-left-rail space-y-5">
      {/* User Profile Card */}
      <section className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="h-[88px] nexora-banner-gradient" />

        <div className="px-5 pb-5 text-center">
          <div className="-mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label="Open My Profile page"
              className="rounded-full p-1 bg-white shadow-sm cursor-pointer hover:scale-[1.02] transition-transform focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <Avatar
                src={user.avatarUrl}
                alt={user.name}
                initials={user.initials}
                tone={user.avatarTone}
                size="xl"
              />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="mt-3 block mx-auto group cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md"
          >
            <h2 className="text-[18px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight">
              {user.name}
            </h2>
          </button>

          <p className="mt-0.5 text-[13px] text-slate-600 leading-snug">{user.designation}</p>
          {user.openToCollaborate && (
            <p className="mt-1.5 text-[11.5px] font-medium text-emerald-700">
              {user.openStatusLabel}
            </p>
          )}

          <button
            type="button"
            onClick={() => onNavigate('network')}
            className="mt-3 inline-block text-[13px] font-medium text-slate-700 hover:text-blue-600 transition-colors cursor-pointer"
          >
            My Network (<span className="font-mono-nums">{connectionCount}</span> Connections)
          </button>

          {/* Mini Avatar Stack + Network Directory Quick Button */}
          <div className="mt-3.5 flex items-center justify-center">
            <div className="flex items-center -space-x-2">
              {stackProfiles.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onSelectProfile(member)}
                  title={`${member.name} — ${member.designation}`}
                  className="rounded-full ring-2 ring-white hover:z-10 transition-transform duration-150 hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <Avatar
                    src={member.avatarUrl}
                    alt={member.name}
                    initials={member.initials}
                    tone={member.avatarTone}
                    size="sm"
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('network')}
                aria-label="Open My Network Directory"
                title="Explore Business Directory"
                className="w-9 h-9 rounded-full ring-2 ring-white bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Connected Quick Links */}
          <div className="mt-5 pt-3.5 border-t border-slate-100 space-y-1 text-left">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Bookmark className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                Saved Posts & Profile
              </span>
              <span className="font-mono-nums text-slate-500">{savedPostsCount}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                Upcoming Events
              </span>
              <span className="font-mono-nums text-slate-500">{rsvpedEventsCount}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                Account Preferences
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Recent Activity Card */}
      {showActivity && (
        <section className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="text-[16px] font-semibold text-slate-900">Recent Activity</h3>

          <ul className="mt-4 divide-y divide-slate-100">
            {activities.slice(0, 5).map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                <Avatar
                  src={item.actorAvatar}
                  alt={item.actorName}
                  initials={item.actorInitials}
                  tone={item.actorTone}
                  size="xs"
                  className="mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] text-slate-700 leading-snug">{item.description}</p>
                  <span className="block mt-1 text-[11px] text-slate-400 font-mono-nums">
                    {item.timestamp}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
};
