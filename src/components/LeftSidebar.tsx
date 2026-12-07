import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { ActivityItem, BusinessProfile } from '../types/nexora';
import { CURRENT_USER } from '../data/nexoraData';
import { Avatar } from './Avatar';

interface LeftSidebarProps {
  connectionCount: number;
  profiles: BusinessProfile[];
  activities: ActivityItem[];
  onOpenNetwork: () => void;
  onSelectProfile: (profile: BusinessProfile) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  connectionCount,
  profiles,
  activities,
  onOpenNetwork,
  onSelectProfile,
}) => {
  const stackProfiles = profiles.slice(0, 4);

  return (
    <aside aria-label="User Profile and Recent Activity" className="nexora-left-rail space-y-5">
      {/* User Profile Card matching NEXORA gradient banner theme */}
      <section className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="h-[88px] nexora-banner-gradient" />

        <div className="px-5 pb-6 text-center">
          <div className="-mt-12 flex justify-center">
            <div className="rounded-full p-1 bg-white shadow-sm">
              <Avatar
                src={CURRENT_USER.avatarUrl}
                alt={CURRENT_USER.name}
                initials={CURRENT_USER.initials}
                tone={CURRENT_USER.avatarTone}
                size="xl"
              />
            </div>
          </div>

          <h2 className="mt-3 text-[18px] font-semibold text-slate-900 tracking-tight">
            {CURRENT_USER.name}
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-600 leading-snug">
            {CURRENT_USER.designation}
          </p>

          <button
            type="button"
            onClick={onOpenNetwork}
            className="mt-3 inline-block text-[13px] font-medium text-slate-700 hover:text-blue-600 transition-colors cursor-pointer"
          >
            My Network (<span className="font-mono-nums">{connectionCount}</span> Connections)
          </button>

          {/* Mini Avatar Stack + Network Directory Quick Button */}
          <div className="mt-4 flex items-center justify-center">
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
                onClick={onOpenNetwork}
                aria-label="Open My Network Directory"
                title="Explore Business Directory"
                className="w-9 h-9 rounded-full ring-2 ring-white bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Activity Card */}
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
    </aside>
  );
};
