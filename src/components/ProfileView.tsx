import React, { useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Edit3,
  MapPin,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  BusinessEvent,
  BusinessProfile,
  FeedPost,
  JobListing,
  NavTab,
  UserProfile,
} from '../types/nexora';
import { Avatar } from './Avatar';

interface ProfileViewProps {
  user: UserProfile;
  connectionCount: number;
  posts: FeedPost[];
  jobs: JobListing[];
  events: BusinessEvent[];
  profiles: BusinessProfile[];
  onUpdateUser: (updated: UserProfile) => void;
  onNavigate: (tab: NavTab) => void;
  onSelectProfile: (profile: BusinessProfile) => void;
  onDeletePost: (postId: string) => void;
  onToggleSavePost: (postId: string) => void;
}

type ProfileSectionTab = 'posts' | 'saved' | 'applications' | 'connections';

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  connectionCount,
  posts,
  jobs,
  events,
  profiles,
  onUpdateUser,
  onNavigate,
  onSelectProfile,
  onDeletePost,
  onToggleSavePost,
}) => {
  const [sectionTab, setSectionTab] = useState<ProfileSectionTab>('posts');
  const [editing, setEditing] = useState(false);

  const [name, setName] = useState(user.name);
  const [designation, setDesignation] = useState(user.designation);
  const [company, setCompany] = useState(user.company);
  const [location, setLocation] = useState(user.location);
  const [bio, setBio] = useState(user.bio);
  const [skillsInput, setSkillsInput] = useState(user.skills.join(', '));
  const [openToCollaborate, setOpenToCollaborate] = useState(user.openToCollaborate);
  const [openStatusLabel, setOpenStatusLabel] = useState(user.openStatusLabel);

  const myPosts = posts.filter((p) => p.authorId === user.id);
  const savedPosts = posts.filter((p) => p.savedByMe);
  const appliedJobs = jobs.filter((j) => j.applied);
  const rsvpedEvents = events.filter((e) => e.rsvped);
  const connectedProfiles = profiles.filter((p) => p.connectionStatus === 'connected');

  const openEditor = () => {
    setName(user.name);
    setDesignation(user.designation);
    setCompany(user.company);
    setLocation(user.location);
    setBio(user.bio);
    setSkillsInput(user.skills.join(', '));
    setOpenToCollaborate(user.openToCollaborate);
    setOpenStatusLabel(user.openStatusLabel);
    setEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim() || user.name;
    const parts = cleanedName.split(/\s+/);
    const computedInitials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : cleanedName.slice(0, 2).toUpperCase();

    const parsedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onUpdateUser({
      ...user,
      name: cleanedName,
      initials: computedInitials,
      designation: designation.trim() || user.designation,
      company: company.trim() || user.company,
      location: location.trim() || user.location,
      bio: bio.trim() || user.bio,
      skills: parsedSkills.length > 0 ? parsedSkills : user.skills,
      openToCollaborate,
      openStatusLabel: openStatusLabel.trim() || 'Open to Advisory & Product Partnerships',
    });
    setEditing(false);
  };

  return (
    <section aria-label="My Profile Page" className="space-y-6">
      {/* Primary Profile Header Card */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="h-32 nexora-banner-gradient" />

        <div className="px-6 pb-6">
          <div className="-mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="rounded-full p-1.5 bg-white shadow-sm w-fit">
              <Avatar
                src={user.avatarUrl}
                alt={user.name}
                initials={user.initials}
                tone={user.avatarTone}
                size="xl"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openEditor}
                className="h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Preferences</span>
              </button>
            </div>
          </div>

          <div className="mt-4">
            <h1 className="text-[24px] font-semibold text-slate-900 tracking-tight leading-tight">
              {user.name}
            </h1>
            <p className="mt-1 text-[15px] font-medium text-slate-700">{user.designation}</p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                <Building2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                {user.company}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                {user.location}
              </span>
              {user.openToCollaborate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-emerald-700">{user.openStatusLabel}</span>
                </>
              )}
            </div>

            <p className="mt-4 text-[14px] text-slate-700 leading-relaxed max-w-3xl">{user.bio}</p>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500">Core Skills</p>
              <p className="mt-1.5 text-[13.5px] font-medium text-slate-800">
                {user.skills.join('  ·  ')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Connected Quick Summary Strip (Links directly to each respective webpage) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('network')}
          className="bg-white rounded-2xl p-5 shadow-sm text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Connections</span>
            <Users className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono-nums">
            {connectionCount}
          </p>
          <p className="mt-1 text-xs text-blue-600 font-medium">Manage network</p>
        </button>

        <button
          type="button"
          onClick={() => setSectionTab('saved')}
          className="bg-white rounded-2xl p-5 shadow-sm text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Saved Posts</span>
            <Bookmark className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono-nums">
            {savedPosts.length}
          </p>
          <p className="mt-1 text-xs text-blue-600 font-medium">Review bookmarks</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('jobs')}
          className="bg-white rounded-2xl p-5 shadow-sm text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Applied Jobs</span>
            <Briefcase className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono-nums">
            {appliedJobs.length}
          </p>
          <p className="mt-1 text-xs text-blue-600 font-medium">Explore careers</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('events')}
          className="bg-white rounded-2xl p-5 shadow-sm text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Event RSVPs</span>
            <Calendar className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono-nums">
            {rsvpedEvents.length}
          </p>
          <p className="mt-1 text-xs text-blue-600 font-medium">Browse summits</p>
        </button>
      </div>

      {/* Tabbed Portfolio & Saved Items Workspace */}
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-5">
        <div
          role="tablist"
          aria-label="Profile activity sections"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit overflow-x-auto max-w-full"
        >
          {(
            [
              { id: 'posts', label: `My Posts (${myPosts.length})` },
              { id: 'saved', label: `Saved Posts (${savedPosts.length})` },
              { id: 'applications', label: `Applied Jobs (${appliedJobs.length})` },
              { id: 'connections', label: `Connected (${connectedProfiles.length})` },
            ] as { id: ProfileSectionTab; label: string }[]
          ).map((tab) => {
            const active = sectionTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSectionTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* My Posts */}
        {sectionTab === 'posts' && (
          <div>
            {myPosts.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-slate-900">No posts published yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Share an industry update, media highlight, or executive poll from the Home feed.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Create Your First Post
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {myPosts.map((post) => (
                  <li key={post.id} className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500 font-mono-nums">
                        Published {post.timestamp} · {post.likes} likes · {post.comments.length} comments
                      </p>
                      <p className="mt-1.5 text-[14px] text-slate-800 leading-relaxed">{post.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      aria-label="Delete post"
                      className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Saved Posts */}
        {sectionTab === 'saved' && (
          <div>
            {savedPosts.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-slate-900">No saved posts yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Click the Save bookmark button on any post in the Activity Feed to read it later.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Go to Activity Feed
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {savedPosts.map((post) => (
                  <li key={post.id} className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {post.authorName}{' '}
                        <span className="font-normal text-slate-500">· {post.timestamp}</span>
                      </p>
                      <p className="mt-1 text-[13.5px] text-slate-700 leading-relaxed line-clamp-2">
                        {post.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSavePost(post.id)}
                      className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Applied Jobs */}
        {sectionTab === 'applications' && (
          <div>
            {appliedJobs.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-slate-900">No job applications submitted yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Explore open corporate leadership and technology roles with transparent ₹ LPA ranges.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('jobs')}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Browse Open Roles
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {appliedJobs.map((job) => (
                  <li key={job.id} className="py-4 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[14.5px] font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {job.company} · {job.location} · <span className="font-mono-nums">{job.salaryRange}</span>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Application Submitted
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Active Connections */}
        {sectionTab === 'connections' && (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {connectedProfiles.map((member) => (
              <li key={member.id}>
                <button
                  type="button"
                  onClick={() => onSelectProfile(member)}
                  className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-slate-50 transition-colors flex items-center gap-3 cursor-pointer"
                >
                  <Avatar
                    src={member.avatarUrl}
                    alt={member.name}
                    initials={member.initials}
                    tone={member.avatarTone}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-slate-900 truncate">{member.name}</p>
                    <p className="text-xs text-slate-600 truncate">
                      {member.designation} · {member.company}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          onClick={() => setEditing(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="edit-profile-title" className="text-[18px] font-semibold text-slate-900">
                Edit Your Profile
              </h2>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Close edit profile modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="edit-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="edit-company" className="block text-xs font-semibold text-slate-700 mb-1">
                    Company
                  </label>
                  <input
                    id="edit-company"
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="edit-role" className="block text-xs font-semibold text-slate-700 mb-1">
                    Designation
                  </label>
                  <input
                    id="edit-role"
                    type="text"
                    required
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="edit-location" className="block text-xs font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    id="edit-location"
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-bio" className="block text-xs font-semibold text-slate-700 mb-1">
                  Professional Summary
                </label>
                <textarea
                  id="edit-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                <label htmlFor="edit-skills" className="block text-xs font-semibold text-slate-700 mb-1">
                  Skills (comma-separated)
                </label>
                <input
                  id="edit-skills"
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={openToCollaborate}
                    onChange={(e) => setOpenToCollaborate(e.target.checked)}
                    className="w-4 h-4 rounded accent-blue-600"
                  />
                  Show availability status on profile
                </label>
                {openToCollaborate && (
                  <input
                    type="text"
                    value={openStatusLabel}
                    onChange={(e) => setOpenStatusLabel(e.target.value)}
                    placeholder="e.g., Open to Advisory & Product Partnerships"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
