import React, { useEffect } from 'react';
import { Building2, Check, Clock, Mail, MapPin, UserPlus, X } from 'lucide-react';
import { BusinessProfile } from '../types/nexora';
import { Avatar } from './Avatar';

interface ProfileModalProps {
  profile: BusinessProfile | null;
  onClose: () => void;
  onToggleConnect: (profileId: string) => void;
  onMessageProfile: (profile: BusinessProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onClose,
  onToggleConnect,
  onMessageProfile,
}) => {
  useEffect(() => {
    if (!profile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [profile, onClose]);

  if (!profile) return null;

  const status = profile.connectionStatus;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-name"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        {/* Modal Cover Banner */}
        <div className="relative h-28 nexora-banner-gradient">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-slate-950/35 hover:bg-slate-950/55 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pb-7">
          {/* Portrait & Primary Actions */}
          <div className="-mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="rounded-full p-1 bg-white shadow-sm w-fit">
              <Avatar
                src={profile.avatarUrl}
                alt={profile.name}
                initials={profile.initials}
                tone={profile.avatarTone}
                size="xl"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleConnect(profile.id)}
                className={`h-9 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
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
                onClick={() => {
                  onClose();
                  onMessageProfile(profile);
                }}
                className="h-9 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Message</span>
              </button>
            </div>
          </div>

          {/* Identity & Company Details */}
          <div className="mt-4">
            <h2
              id="profile-modal-name"
              className="text-[22px] font-semibold text-slate-900 leading-tight"
            >
              {profile.name}
            </h2>
            <p className="mt-1 text-[14.5px] font-medium text-slate-700">{profile.designation}</p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                <Building2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                {profile.company}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                {profile.location}
              </span>
              <span aria-hidden="true">·</span>
              <span>{profile.industry}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-nums">
                {profile.totalConnections} Connections ({profile.mutualConnections} mutual)
              </span>
            </div>
          </div>

          {/* Executive Bio */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500">About</h3>
            <p className="mt-2 text-[14px] text-slate-700 leading-relaxed">{profile.bio}</p>
          </div>

          {/* Skills (Zero-Pill Clean Typographic List) */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500">Core Expertise</h3>
            <p className="mt-2 text-[13.5px] font-medium text-slate-800 leading-relaxed">
              {profile.skills.join('  ·  ')}
            </p>
          </div>

          {/* Experience Timeline */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500">Experience</h3>
            <ul className="mt-3 space-y-4">
              {profile.experience.map((exp, idx) => (
                <li key={idx} className="space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                    <p className="text-[14px] font-semibold text-slate-900">
                      {exp.role}{' '}
                      <span className="font-normal text-slate-600">at {exp.company}</span>
                    </p>
                    <span className="text-xs text-slate-500 font-mono-nums shrink-0">
                      {exp.period}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-600 leading-relaxed">{exp.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
