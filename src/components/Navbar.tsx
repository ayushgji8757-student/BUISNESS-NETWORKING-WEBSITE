import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Calendar,
  Home,
  LayoutGrid,
  Menu,
  MessageSquare,
  PlusSquare,
  Search,
  Settings,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { NavTab, NotificationItem, UserProfile } from '../types/nexora';
import { NexoraLogo } from './NexoraLogo';
import { Avatar } from './Avatar';

interface NavbarProps {
  user: UserProfile;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  onClickNotification: (notification: NotificationItem) => void;
  unreadMessagesCount: number;
  pendingInvitationsCount: number;
  onOpenQuickPost: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllNotificationsRead,
  onClickNotification,
  unreadMessagesCount,
  pendingInvitationsCount,
  onOpenQuickPost,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadNotifs = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const desktopNavItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'network', label: 'Network', icon: Users, badge: pendingInvitationsCount },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'messaging', label: 'Messages', icon: MessageSquare, badge: unreadMessagesCount },
  ];

  return (
    <>
      {/* Semantic Top Header Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-5">
          {/* Left Zone: Brand Logo */}
          <button
            type="button"
            onClick={() => {
              onSelectTab('home');
              setMobileMenuOpen(false);
            }}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 rounded-md cursor-pointer"
            aria-label="NEXORA Home"
          >
            <NexoraLogo compact={false} />
          </button>

          {/* Center Zone: Functional Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-[300px] lg:max-w-[330px] relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search people, posts, jobs, events..."
              aria-label="Search NEXORA"
              className="w-full h-9 pl-10 pr-8 rounded-lg bg-[#162033] text-sm text-slate-100 placeholder:text-slate-400 border border-slate-700/70 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Zone: Desktop Connected Webpage Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-0.5 lg:gap-1.5 shrink-0"
          >
            {desktopNavItems.map(({ id, label, icon: Icon, badge }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  className={`relative flex flex-col items-center justify-center px-2.5 lg:px-3 h-16 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <span className="relative">
                    <Icon className={`w-5 h-5 mb-1 ${isActive ? 'text-blue-400' : ''}`} />
                    {badge && badge > 0 ? (
                      <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-[10px] font-semibold text-white flex items-center justify-center font-mono-nums">
                        {badge}
                      </span>
                    ) : null}
                  </span>
                  <span>{label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-t-full bg-gradient-to-r from-cyan-400 to-blue-500" />
                  )}
                </button>
              );
            })}

            {/* Notifications Dropdown Trigger with Unread Badge */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-label={`Notifications${unreadNotifs > 0 ? `, ${unreadNotifs} unread` : ''}`}
                className={`relative flex flex-col items-center justify-center px-2.5 lg:px-3 h-16 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 ${
                  notifOpen ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <span className="relative">
                  <Bell className="w-5 h-5 mb-1" />
                  {unreadNotifs > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-[10px] font-semibold text-white flex items-center justify-center font-mono-nums">
                      {unreadNotifs}
                    </span>
                  )}
                </span>
                <span>Alerts</span>
              </button>

              {notifOpen && (
                <div
                  role="region"
                  aria-label="Notifications panel"
                  className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 text-slate-900"
                >
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">Notifications</span>
                    {unreadNotifs > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllNotificationsRead}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onClickNotification(item);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                          item.unread ? 'bg-blue-50/50' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[13px] font-semibold text-slate-900 leading-snug">
                            {item.title}
                          </p>
                          <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0 font-mono-nums">
                            {item.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.detail}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Guidelines Tab */}
            <button
              type="button"
              onClick={() => onSelectTab('guidelines')}
              className={`relative flex flex-col items-center justify-center px-2.5 lg:px-3 h-16 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 ${
                activeTab === 'guidelines' ? 'text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <LayoutGrid
                className={`w-5 h-5 mb-1 ${activeTab === 'guidelines' ? 'text-blue-400' : ''}`}
              />
              <span>Guidelines</span>
              {activeTab === 'guidelines' && (
                <span className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-t-full bg-gradient-to-r from-cyan-400 to-blue-500" />
              )}
            </button>

            {/* Connected My Profile Button */}
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              aria-label="Open My Profile"
              className={`relative flex flex-col items-center justify-center pl-2.5 pr-1 h-16 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-l border-slate-800 ml-1 focus-visible:outline-2 focus-visible:outline-blue-500 ${
                activeTab === 'profile' || activeTab === 'settings'
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Avatar
                src={user.avatarUrl}
                alt={user.name}
                initials={user.initials}
                tone={user.avatarTone}
                size="xs"
                className={`mb-0.5 ring-2 ${
                  activeTab === 'profile' ? 'ring-cyan-400' : 'ring-slate-700'
                }`}
              />
              <span>Me</span>
              {(activeTab === 'profile' || activeTab === 'settings') && (
                <span className="absolute bottom-0 left-2 right-0 h-[2.5px] rounded-t-full bg-gradient-to-r from-cyan-400 to-blue-500" />
              )}
            </button>
          </nav>

          {/* Mobile Right Controls: Search + Hamburger Menu */}
          <div className="flex md:hidden items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              aria-label="Toggle search"
              className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setMobileSearchOpen(false);
              }}
              aria-label="Open navigation menu"
              className="relative w-10 h-10 flex items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              {unreadNotifs > 0 && !mobileMenuOpen && (
                <span className="absolute top-1.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-red-600 text-[9px] font-bold text-white flex items-center justify-center font-mono-nums">
                  {unreadNotifs}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Input */}
        {mobileSearchOpen && (
          <div className="md:hidden px-4 pb-3 border-t border-slate-800/70 pt-2.5 bg-[#0B1120]">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search people, posts, jobs, events..."
                className="w-full h-10 pl-9 pr-8 rounded-lg bg-[#162033] text-sm text-white placeholder:text-slate-400 border border-slate-700 focus:outline-none focus:border-blue-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Hamburger Drawer Menu with all Connected Webpages */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800 bg-[#0F172A] px-4 py-4 space-y-2.5 max-h-[80vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => {
                onSelectTab('profile');
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-lg bg-[#162033] text-slate-100 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-cyan-400" />
                My Profile ({user.name})
              </span>
              <span className="text-xs text-slate-400">Open</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('events');
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-lg bg-[#162033] text-slate-100 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-blue-400" />
                Events & Summits
              </span>
              <span className="text-xs text-slate-400">Open</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('guidelines');
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-lg bg-[#162033] text-slate-100 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                Website Guidelines & Standards
              </span>
              <span className="text-xs text-slate-400">View</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('settings');
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-lg bg-[#162033] text-slate-100 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-slate-300" />
                Account & Preferences
              </span>
              <span className="text-xs text-slate-400">Edit</span>
            </button>

            <a
              href="/nexora-standalone.html"
              download="nexora-standalone.html"
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-lg bg-[#162033] text-blue-300 text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <span>Download Offline HTML Copy</span>
              <span className="text-xs text-blue-400">Save</span>
            </a>

            <div className="rounded-lg bg-[#162033] p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Notifications ({unreadNotifs} unread)
                </span>
                {unreadNotifs > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="text-xs text-blue-400 font-medium cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onClickNotification(item);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left p-2 rounded-md hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-medium text-white">{item.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.timestamp}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-[#0B1120]/98 backdrop-blur-md border-t border-slate-800 grid grid-cols-5 items-center px-1"
      >
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium cursor-pointer ${
            activeTab === 'home' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('network')}
          className={`relative flex flex-col items-center justify-center h-full text-[10px] font-medium cursor-pointer ${
            activeTab === 'network' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <span className="relative">
            <Users className="w-5 h-5 mb-0.5" />
            {pendingInvitationsCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[14px] h-3.5 px-1 rounded-full bg-blue-600 text-[9px] font-bold text-white flex items-center justify-center font-mono-nums">
                {pendingInvitationsCount}
              </span>
            )}
          </span>
          <span>Network</span>
        </button>

        <button
          type="button"
          onClick={onOpenQuickPost}
          className="flex flex-col items-center justify-center h-full text-[10px] font-medium text-slate-200 hover:text-blue-400 cursor-pointer"
        >
          <PlusSquare className="w-5 h-5 mb-0.5 text-blue-400" />
          <span>Post</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('jobs')}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium cursor-pointer ${
            activeTab === 'jobs' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <Briefcase className="w-5 h-5 mb-0.5" />
          <span>Jobs</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('messaging')}
          className={`relative flex flex-col items-center justify-center h-full text-[10px] font-medium cursor-pointer ${
            activeTab === 'messaging' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <span className="relative">
            <MessageSquare className="w-5 h-5 mb-0.5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[14px] h-3.5 px-1 rounded-full bg-blue-600 text-[9px] font-bold text-white flex items-center justify-center font-mono-nums">
                {unreadMessagesCount}
              </span>
            )}
          </span>
          <span>Messages</span>
        </button>
      </nav>
    </>
  );
};
