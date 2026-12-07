import React, { useState } from 'react';
import { RotateCcw, ShieldCheck, User } from 'lucide-react';
import { AppSettings, NavTab } from '../types/nexora';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetDemoData: () => void;
  onNavigate: (tab: NavTab) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetDemoData,
  onNavigate,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleField = (
    key: 'jobAlerts' | 'eventReminders' | 'weeklyDigest' | 'showActivityStatus'
  ) => {
    onUpdateSettings({ ...settings, [key]: !settings[key] });
  };

  return (
    <section aria-label="Account and Preferences" className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="h-2 nexora-banner-gradient" />
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-semibold text-slate-900 tracking-tight">
              Account & Preferences
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-600">
              Control profile visibility, corporate alert preferences, and local demo storage.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>My Profile</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guidelines')}
              className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Guidelines</span>
            </button>
          </div>
        </div>
      </div>

      {/* Privacy & Visibility */}
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-[16px] font-semibold text-slate-900">Privacy & Visibility</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Decide how executives and recruiters discover your profile across NEXORA.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div>
            <p className="text-sm font-medium text-slate-900">Profile Discovery Scope</p>
            <p className="text-xs text-slate-500">
              Allow all verified members or only direct connections to view full experience details.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
            {(['Public', 'Connections Only'] as AppSettings['profileVisibility'][]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, profileVisibility: mode })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  settings.profileVisibility === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div>
            <p className="text-sm font-medium text-slate-900">Show Recent Activity on Dashboard</p>
            <p className="text-xs text-slate-500">
              Record your likes, comments, and new connections in the left sidebar feed.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showActivityStatus}
            onClick={() => toggleField('showActivityStatus')}
            className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
              settings.showActivityStatus ? 'bg-[#2563EB]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                settings.showActivityStatus ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Notifications Preferences */}
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-[16px] font-semibold text-slate-900">Alerts & Notifications</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose which corporate updates trigger notifications.
          </p>
        </div>

        {(
          [
            {
              key: 'jobAlerts',
              label: 'Matched Corporate Job Alerts',
              desc: 'Get notified when new FinTech & SaaS leadership roles match your skills.',
            },
            {
              key: 'eventReminders',
              label: 'Event & Summit Reminders',
              desc: 'Receive reminders 24 hours before conferences and roundtables you RSVP to.',
            },
            {
              key: 'weeklyDigest',
              label: 'Weekly Industry News Briefing',
              desc: 'Curated Monday digest covering Indian enterprise SaaS and capital markets.',
            },
          ] as const
        ).map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100"
          >
            <div>
              <p className="text-sm font-medium text-slate-900">{row.label}</p>
              <p className="text-xs text-slate-500">{row.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings[row.key]}
              onClick={() => toggleField(row.key)}
              className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                settings[row.key] ? 'bg-[#2563EB]' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                  settings[row.key] ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Presentation Utility: Reset Saved Local Storage */}
      <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[16px] font-semibold text-slate-900">Presentation Demo Data</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            All posts, connections, RSVPs, and profile edits save automatically in your browser. Reset
            anytime to restore the default dataset.
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-9 px-3.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setConfirmReset(false);
              }}
              className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Confirm Reset
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="h-9 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>
    </section>
  );
};
