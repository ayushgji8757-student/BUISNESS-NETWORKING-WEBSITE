import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityItem,
  AppSettings,
  BusinessEvent,
  BusinessProfile,
  ChatConversation,
  ConnectionStatus,
  FeedPost,
  IncomingRequest,
  JobListing,
  NavTab,
  NotificationItem,
  PostPoll,
  UserProfile,
} from './types/nexora';
import {
  INDUSTRY_NEWS,
  INITIAL_ACTIVITIES,
  INITIAL_CONVERSATIONS,
  INITIAL_EVENTS,
  INITIAL_INCOMING_REQUESTS,
  INITIAL_JOBS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_PROFILES,
  INITIAL_SETTINGS,
  INITIAL_USER,
} from './data/nexoraData';
import { Navbar } from './components/Navbar';
import { LeftSidebar } from './components/LeftSidebar';
import { FeedView } from './components/FeedView';
import { RightSidebar } from './components/RightSidebar';
import { ProfileView } from './components/ProfileView';
import { NetworkView } from './components/NetworkView';
import { JobsView } from './components/JobsView';
import { EventsView } from './components/EventsView';
import { MessagingView } from './components/MessagingView';
import { GuidelinesView } from './components/GuidelinesView';
import { SettingsView } from './components/SettingsView';
import { ProfileModal } from './components/ProfileModal';

const STORAGE_KEY = 'nexora_platform_state_v2';
const VALID_TABS: NavTab[] = [
  'home',
  'profile',
  'network',
  'jobs',
  'events',
  'messaging',
  'guidelines',
  'settings',
];

function parseTabFromHash(): NavTab {
  const cleaned = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase() as NavTab;
  return VALID_TABS.includes(cleaned) ? cleaned : 'home';
}

interface PersistedState {
  user: UserProfile;
  profiles: BusinessProfile[];
  incomingRequests: IncomingRequest[];
  posts: FeedPost[];
  activities: ActivityItem[];
  jobs: JobListing[];
  events: BusinessEvent[];
  notifications: NotificationItem[];
  conversations: ChatConversation[];
  guidelinesAcknowledged: boolean;
  settings: AppSettings;
}

function loadSavedState(): Partial<PersistedState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export default function App() {
  const initialSaved = useMemo(() => loadSavedState(), []);

  const [activeTab, setActiveTab] = useState<NavTab>(() => parseTabFromHash());
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<UserProfile>(() => initialSaved.user || INITIAL_USER);
  const [profiles, setProfiles] = useState<BusinessProfile[]>(
    () => initialSaved.profiles || INITIAL_PROFILES
  );
  const [incomingRequests, setIncomingRequests] = useState<IncomingRequest[]>(
    () => initialSaved.incomingRequests || INITIAL_INCOMING_REQUESTS
  );
  const [posts, setPosts] = useState<FeedPost[]>(() => initialSaved.posts || INITIAL_POSTS);
  const [activities, setActivities] = useState<ActivityItem[]>(
    () => initialSaved.activities || INITIAL_ACTIVITIES
  );
  const [jobs, setJobs] = useState<JobListing[]>(() => initialSaved.jobs || INITIAL_JOBS);
  const [events, setEvents] = useState<BusinessEvent[]>(
    () => initialSaved.events || INITIAL_EVENTS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    () => initialSaved.notifications || INITIAL_NOTIFICATIONS
  );
  const [conversations, setConversations] = useState<ChatConversation[]>(
    () => initialSaved.conversations || INITIAL_CONVERSATIONS
  );
  const [activeChatProfileId, setActiveChatProfileId] = useState<string>('prof-vikram');
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [guidelinesAcknowledged, setGuidelinesAcknowledged] = useState<boolean>(
    () => initialSaved.guidelinesAcknowledged ?? false
  );
  const [settings, setSettings] = useState<AppSettings>(
    () => initialSaved.settings || INITIAL_SETTINGS
  );
  const [toast, setToast] = useState<string | null>(null);

  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync URL hash navigation for connected webpages (enables browser Back/Forward)
  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(parseTabFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (tab: NavTab) => {
    setActiveTab(tab);
    const targetHash = `#/${tab}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Persist user actions across reloads
  useEffect(() => {
    try {
      const payload: PersistedState = {
        user,
        profiles,
        incomingRequests,
        posts,
        activities,
        jobs,
        events,
        notifications,
        conversations,
        guidelinesAcknowledged,
        settings,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [
    user,
    profiles,
    incomingRequests,
    posts,
    activities,
    jobs,
    events,
    notifications,
    conversations,
    guidelinesAcknowledged,
    settings,
  ]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const pushActivity = (description: string) => {
    const newItem: ActivityItem = {
      id: `act-${Date.now()}`,
      actorName: user.name,
      actorAvatar: user.avatarUrl,
      actorInitials: user.initials,
      actorTone: user.avatarTone,
      description,
      timestamp: 'Just now',
    };
    setActivities((prev) => [newItem, ...prev]);
  };

  // Dynamic connection count
  const connectionCount = useMemo(() => {
    const initialConnected = INITIAL_PROFILES.filter(
      (p) => p.connectionStatus === 'connected'
    ).length;
    const currentConnected = profiles.filter((p) => p.connectionStatus === 'connected').length;
    return user.baseConnections + (currentConnected - initialConnected);
  }, [profiles, user.baseConnections]);

  const unreadMessagesCount = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const savedPostsCount = useMemo(() => posts.filter((p) => p.savedByMe).length, [posts]);
  const rsvpedEventsCount = useMemo(() => events.filter((e) => e.rsvped).length, [events]);

  const recommendedProfiles = useMemo(
    () => profiles.filter((p) => p.recommended),
    [profiles]
  );

  const selectedProfile = useMemo(
    () => profiles.find((p) => p.id === selectedProfileId) || null,
    [profiles, selectedProfileId]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (post) =>
        post.content.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.authorRole.toLowerCase().includes(q) ||
        (post.articleTitle && post.articleTitle.toLowerCase().includes(q)) ||
        (post.poll && post.poll.question.toLowerCase().includes(q))
    );
  }, [posts, searchQuery]);

  // Connect status cycles: none -> pending -> connected -> none
  const handleToggleConnect = (profileId: string) => {
    const target = profiles.find((p) => p.id === profileId);
    if (!target) return;

    const nextStatus: ConnectionStatus =
      target.connectionStatus === 'none'
        ? 'pending'
        : target.connectionStatus === 'pending'
        ? 'connected'
        : 'none';

    setProfiles((prev) =>
      prev.map((p) =>
        p.id === profileId
          ? {
              ...p,
              connectionStatus: nextStatus,
              totalConnections:
                nextStatus === 'connected'
                  ? p.totalConnections + 1
                  : target.connectionStatus === 'connected'
                  ? p.totalConnections - 1
                  : p.totalConnections,
            }
          : p
      )
    );

    if (nextStatus === 'pending') {
      pushActivity(`Sent a connection request to ${target.name}.`);
      showToast(`Invitation sent to ${target.name} (Pending)`);
    } else if (nextStatus === 'connected') {
      pushActivity(`Connected with ${target.name} at ${target.company}.`);
      showToast(`You are now connected with ${target.name}`);
    } else {
      showToast(`Removed connection with ${target.name}`);
    }
  };

  // Accept incoming invitation -> promote to connected directory profile
  const handleAcceptRequest = (requestId: string) => {
    const req = incomingRequests.find((r) => r.id === requestId);
    if (!req) return;

    const newProfile: BusinessProfile = {
      id: `prof-${req.id}`,
      name: req.name,
      designation: req.designation,
      company: req.company,
      location: req.location,
      industry: req.industry,
      initials: req.initials,
      avatarTone: req.avatarTone,
      mutualConnections: req.mutualConnections,
      totalConnections: 320,
      connectionStatus: 'connected',
      bio: `${req.designation} at ${req.company}, based in ${req.location}. Active collaborator across enterprise partnerships and industry forums on NEXORA.`,
      skills: ['Strategic Partnerships', req.industry, 'Executive Networking'],
      experience: [
        {
          role: req.designation,
          company: req.company,
          period: '2022 – Present',
          summary: `Leading strategic initiatives and B2B expansion at ${req.company}.`,
        },
      ],
    };

    setIncomingRequests((prev) => prev.filter((r) => r.id !== requestId));
    setProfiles((prev) => [newProfile, ...prev]);
    pushActivity(`Accepted ${req.name}'s connection invitation.`);
    showToast(`${req.name} is now in your network`);
  };

  const handleDeclineRequest = (requestId: string) => {
    const req = incomingRequests.find((r) => r.id === requestId);
    setIncomingRequests((prev) => prev.filter((r) => r.id !== requestId));
    if (req) {
      showToast(`Ignored invitation from ${req.name}`);
    }
  };

  // Feed Actions
  const handleCreatePost = (payload: {
    content: string;
    imageUrl?: string;
    articleTitle?: string;
    articleSource?: string;
    poll?: PostPoll;
  }) => {
    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      authorRole: `${user.designation} at ${user.company}`,
      authorAvatar: user.avatarUrl,
      authorInitials: user.initials,
      authorTone: user.avatarTone,
      timestamp: 'Just now',
      content: payload.content,
      imageUrl: payload.imageUrl,
      articleTitle: payload.articleTitle,
      articleSource: payload.articleSource,
      poll: payload.poll,
      likes: 1,
      likedByMe: true,
      savedByMe: false,
      shares: 0,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    pushActivity(
      payload.poll
        ? 'You published an executive poll to the Activity Feed.'
        : 'You published a new update to the Activity Feed.'
    );
    showToast('Your post is live on the Activity Feed');
  };

  const handleToggleLike = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    const nextLiked = !target.likedByMe;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: nextLiked,
              likes: nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
            }
          : p
      )
    );

    if (nextLiked) {
      pushActivity(`You liked ${target.authorName}'s post.`);
    }
  };

  const handleToggleSavePost = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const nextSaved = !target.savedByMe;
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, savedByMe: nextSaved } : p))
    );
    showToast(nextSaved ? 'Post saved to your profile bookmarks' : 'Removed from saved posts');
  };

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast('Post deleted from Activity Feed');
  };

  const handleVotePoll = (postId: string, optionId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId || !post.poll) return post;
        const previousVote = post.poll.votedOptionId;
        if (previousVote === optionId) return post;

        return {
          ...post,
          poll: {
            ...post.poll,
            votedOptionId: optionId,
            options: post.poll.options.map((opt) => {
              let delta = 0;
              if (opt.id === optionId) delta += 1;
              if (opt.id === previousVote) delta -= 1;
              return { ...opt, votes: Math.max(0, opt.votes + delta) };
            }),
          },
        };
      })
    );
    showToast('Your poll vote has been recorded');
  };

  const handleAddComment = (postId: string, commentText: string) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  authorName: user.name,
                  authorRole: user.designation,
                  authorAvatar: user.avatarUrl,
                  authorInitials: user.initials,
                  authorTone: user.avatarTone,
                  text: commentText,
                  timestamp: 'Just now',
                },
              ],
            }
          : p
      )
    );
    pushActivity(`You commented on ${target.authorName}'s post.`);
  };

  const handleSharePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, shares: p.shares + 1 } : p))
    );
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/#/home`).catch(() => {});
    }
    showToast('Post link copied and shared');
  };

  // Messaging Actions
  const handleOpenChatWithProfile = (profile: BusinessProfile, prefillMessage?: string) => {
    setConversations((prev) => {
      const existing = prev.find((c) => c.profileId === profile.id);
      if (existing) {
        return prev.map((c) =>
          c.profileId === profile.id
            ? {
                ...c,
                unreadCount: 0,
                messages: prefillMessage
                  ? [
                      ...c.messages,
                      {
                        id: `m-${Date.now()}`,
                        sender: 'me',
                        text: prefillMessage,
                        timestamp: 'Just now',
                      },
                    ]
                  : c.messages,
              }
            : c
        );
      }

      return [
        {
          profileId: profile.id,
          unreadCount: 0,
          messages: prefillMessage
            ? [
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text: prefillMessage,
                  timestamp: 'Just now',
                },
              ]
            : [
                {
                  id: `m-${Date.now()}`,
                  sender: 'them',
                  text: `Hello ${user.name.split(' ')[0]}! Thanks for connecting on NEXORA. How can we collaborate?`,
                  timestamp: 'Just now',
                },
              ],
        },
        ...prev,
      ];
    });

    setActiveChatProfileId(profile.id);
    navigateTo('messaging');
  };

  const handleSendPostToChat = (post: FeedPost) => {
    const recipient =
      profiles.find((p) => p.id === activeChatProfileId) ||
      profiles.find((p) => p.id === 'prof-vikram') ||
      profiles[0];
    if (!recipient) return;

    const preview =
      post.content.length > 90 ? `${post.content.slice(0, 90).trim()}...` : post.content;
    handleOpenChatWithProfile(
      recipient,
      `Shared a NEXORA post by ${post.authorName}: "${preview}"`
    );
    showToast(`Post shared with ${recipient.name} in Messaging`);
  };

  const handleSendMessage = (profileId: string, text: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.profileId === profileId
          ? {
              ...c,
              unreadCount: 0,
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text,
                  timestamp: 'Just now',
                },
              ],
            }
          : c
      )
    );

    const recipient = profiles.find((p) => p.id === profileId);
    if (recipient) {
      window.setTimeout(() => {
        setConversations((prev) =>
          prev.map((c) =>
            c.profileId === profileId
              ? {
                  ...c,
                  messages: [
                    ...c.messages,
                    {
                      id: `m-reply-${Date.now()}`,
                      sender: 'them',
                      text: `Thanks for the message, ${user.name.split(' ')[0]}! Let’s schedule a quick call later this week to discuss this further.`,
                      timestamp: 'Just now',
                    },
                  ],
                }
              : c
          )
        );
      }, 1100);
    }
  };

  const handleSelectConversation = (profileId: string) => {
    setActiveChatProfileId(profileId);
    setConversations((prev) =>
      prev.map((c) => (c.profileId === profileId ? { ...c, unreadCount: 0 } : c))
    );
  };

  // Jobs Actions
  const handleApplyJob = (jobId: string, _note: string) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;

    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, applied: true } : j)));
    pushActivity(`Applied for ${target.title} at ${target.company}.`);
    showToast(`Application submitted to ${target.company}`);
  };

  const handleToggleSaveJob = (jobId: string) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, saved: !j.saved } : j)));
    showToast(target.saved ? 'Removed role from saved jobs' : 'Saved role for later');
  };

  const handleCreateJob = (payload: Omit<JobListing, 'id' | 'postedAt' | 'applied' | 'saved'>) => {
    const newJob: JobListing = {
      ...payload,
      id: `job-${Date.now()}`,
      postedAt: 'Just now',
      applied: false,
      saved: false,
    };
    setJobs((prev) => [newJob, ...prev]);
    pushActivity(`Posted a new job opening: ${newJob.title} at ${newJob.company}.`);
    showToast(`Job opening published for ${newJob.company}`);
  };

  // Events Actions
  const handleToggleRsvp = (eventId: string) => {
    const target = events.find((e) => e.id === eventId);
    if (!target) return;
    const nextRsvp = !target.rsvped;

    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? {
              ...e,
              rsvped: nextRsvp,
              attendees: nextRsvp ? e.attendees + 1 : Math.max(0, e.attendees - 1),
            }
          : e
      )
    );

    if (nextRsvp) {
      pushActivity(`Registered for ${target.title}.`);
      showToast(`RSVP confirmed for ${target.title}`);
    } else {
      showToast(`Canceled RSVP for ${target.title}`);
    }
  };

  const handleCreateEvent = (payload: Omit<BusinessEvent, 'id' | 'attendees' | 'rsvped'>) => {
    const newEvent: BusinessEvent = {
      ...payload,
      id: `evt-${Date.now()}`,
      attendees: 1,
      rsvped: true,
    };
    setEvents((prev) => [newEvent, ...prev]);
    pushActivity(`Hosted a new business event: ${newEvent.title}.`);
    showToast(`Event "${newEvent.title}" is now live`);
  };

  // Profile & Settings Actions
  const handleUpdateUser = (updated: UserProfile) => {
    setUser(updated);
    setPosts((prev) =>
      prev.map((p) =>
        p.authorId === updated.id
          ? {
              ...p,
              authorName: updated.name,
              authorRole: `${updated.designation} at ${updated.company}`,
              authorInitials: updated.initials,
            }
          : p
      )
    );
    pushActivity('You updated your NEXORA executive profile.');
    showToast('Profile updated across NEXORA');
  };

  const handleResetDemoData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setUser(INITIAL_USER);
    setProfiles(INITIAL_PROFILES);
    setIncomingRequests(INITIAL_INCOMING_REQUESTS);
    setPosts(INITIAL_POSTS);
    setActivities(INITIAL_ACTIVITIES);
    setJobs(INITIAL_JOBS);
    setEvents(INITIAL_EVENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setConversations(INITIAL_CONVERSATIONS);
    setGuidelinesAcknowledged(false);
    setSettings(INITIAL_SETTINGS);
    setSearchQuery('');
    showToast('Default presentation demo data restored');
  };

  // Notification & Selection Handlers
  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleClickNotification = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    navigateTo(item.targetTab);
  };

  const handleSelectProfileById = (profileId: string) => {
    if (profileId === user.id) {
      navigateTo('profile');
      return;
    }
    const match = profiles.find((p) => p.id === profileId);
    if (match) {
      setSelectedProfileId(match.id);
    }
  };

  const handleOpenQuickPost = () => {
    navigateTo('home');
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      composerInputRef.current?.focus();
    }, 80);
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col">
      <Navbar
        user={user}
        activeTab={activeTab}
        onSelectTab={navigateTo}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        notifications={notifications}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onClickNotification={handleClickNotification}
        unreadMessagesCount={unreadMessagesCount}
        pendingInvitationsCount={incomingRequests.length}
        onOpenQuickPost={handleOpenQuickPost}
      />

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-5 pb-20 md:pb-12">
        {activeTab === 'home' && (
          <div className="nexora-dashboard-grid">
            <LeftSidebar
              user={user}
              connectionCount={connectionCount}
              savedPostsCount={savedPostsCount}
              rsvpedEventsCount={rsvpedEventsCount}
              showActivity={settings.showActivityStatus}
              profiles={profiles}
              activities={activities}
              onNavigate={navigateTo}
              onSelectProfile={(profile) => setSelectedProfileId(profile.id)}
            />

            <FeedView
              user={user}
              posts={filteredPosts}
              profiles={profiles}
              searchQuery={searchQuery}
              composerInputRef={composerInputRef}
              onCreatePost={handleCreatePost}
              onToggleLike={handleToggleLike}
              onToggleSavePost={handleToggleSavePost}
              onDeletePost={handleDeletePost}
              onVotePoll={handleVotePoll}
              onAddComment={handleAddComment}
              onSharePost={handleSharePost}
              onSendPostToChat={handleSendPostToChat}
              onSelectProfileById={handleSelectProfileById}
              onClearSearch={() => setSearchQuery('')}
            />

            <RightSidebar
              news={INDUSTRY_NEWS}
              recommendedProfiles={recommendedProfiles}
              onToggleConnect={handleToggleConnect}
              onSelectProfile={(profile) => setSelectedProfileId(profile.id)}
            />
          </div>
        )}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            connectionCount={connectionCount}
            posts={posts}
            jobs={jobs}
            events={events}
            profiles={profiles}
            onUpdateUser={handleUpdateUser}
            onNavigate={navigateTo}
            onSelectProfile={(profile) => setSelectedProfileId(profile.id)}
            onDeletePost={handleDeletePost}
            onToggleSavePost={handleToggleSavePost}
          />
        )}

        {activeTab === 'network' && (
          <NetworkView
            profiles={profiles}
            incomingRequests={incomingRequests}
            connectionCount={connectionCount}
            searchQuery={searchQuery}
            onToggleConnect={handleToggleConnect}
            onAcceptRequest={handleAcceptRequest}
            onDeclineRequest={handleDeclineRequest}
            onSelectProfile={(profile) => setSelectedProfileId(profile.id)}
            onMessageProfile={(profile) => handleOpenChatWithProfile(profile)}
            onClearSearch={() => setSearchQuery('')}
          />
        )}

        {activeTab === 'jobs' && (
          <JobsView
            user={user}
            jobs={jobs}
            searchQuery={searchQuery}
            onApplyJob={handleApplyJob}
            onToggleSaveJob={handleToggleSaveJob}
            onCreateJob={handleCreateJob}
            onClearSearch={() => setSearchQuery('')}
          />
        )}

        {activeTab === 'events' && (
          <EventsView
            events={events}
            searchQuery={searchQuery}
            onToggleRsvp={handleToggleRsvp}
            onCreateEvent={handleCreateEvent}
            onClearSearch={() => setSearchQuery('')}
          />
        )}

        {activeTab === 'messaging' && (
          <MessagingView
            conversations={conversations}
            profiles={profiles}
            activeProfileId={activeChatProfileId}
            onSelectConversation={handleSelectConversation}
            onStartConversation={(profile) => handleOpenChatWithProfile(profile)}
            onSendMessage={handleSendMessage}
            onOpenProfile={(profile) => setSelectedProfileId(profile.id)}
          />
        )}

        {activeTab === 'guidelines' && (
          <GuidelinesView
            acknowledged={guidelinesAcknowledged}
            onAcknowledge={() => {
              setGuidelinesAcknowledged(true);
              pushActivity('You acknowledged the NEXORA Community Standards.');
              showToast('Thank you for acknowledging NEXORA Community Standards');
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(next) => {
              setSettings(next);
              showToast('Preferences saved');
            }}
            onResetDemoData={handleResetDemoData}
            onNavigate={navigateTo}
          />
        )}
      </main>

      {/* Quiet Semantic Footer Linking All Connected Webpages */}
      <footer className="hidden md:block border-t border-slate-800/80 py-6 mt-auto">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 NEXORA Business Network. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Feed
            </button>
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              My Profile
            </button>
            <button
              type="button"
              onClick={() => navigateTo('network')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => navigateTo('jobs')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Jobs
            </button>
            <button
              type="button"
              onClick={() => navigateTo('events')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Events
            </button>
            <button
              type="button"
              onClick={() => navigateTo('guidelines')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Guidelines
            </button>
            <button
              type="button"
              onClick={() => navigateTo('settings')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Preferences
            </button>
            <a
              href="/nexora-standalone.html"
              download="nexora-standalone.html"
              className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              Download Offline HTML
            </a>
          </div>
        </div>
      </footer>

      {/* Business Profile Detail Modal */}
      <ProfileModal
        profile={selectedProfile}
        onClose={() => setSelectedProfileId(null)}
        onToggleConnect={handleToggleConnect}
        onMessageProfile={(profile) => handleOpenChatWithProfile(profile)}
      />

      {/* Non-intrusive Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 md:bottom-6 right-4 md:right-6 z-50 bg-slate-900 text-white border border-slate-700/80 px-4 py-2.5 rounded-xl shadow-xl text-xs font-medium"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
