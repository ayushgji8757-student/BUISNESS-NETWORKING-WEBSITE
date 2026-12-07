import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityItem,
  BusinessProfile,
  ChatConversation,
  ConnectionStatus,
  FeedPost,
  JobListing,
  NavTab,
  NotificationItem,
} from './types/nexora';
import {
  CURRENT_USER,
  INDUSTRY_NEWS,
  INITIAL_ACTIVITIES,
  INITIAL_CONVERSATIONS,
  INITIAL_JOBS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_PROFILES,
} from './data/nexoraData';
import { Navbar } from './components/Navbar';
import { LeftSidebar } from './components/LeftSidebar';
import { FeedView } from './components/FeedView';
import { RightSidebar } from './components/RightSidebar';
import { NetworkView } from './components/NetworkView';
import { JobsView } from './components/JobsView';
import { MessagingView } from './components/MessagingView';
import { GuidelinesView } from './components/GuidelinesView';
import { ProfileModal } from './components/ProfileModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [profiles, setProfiles] = useState<BusinessProfile[]>(INITIAL_PROFILES);
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_POSTS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [jobs, setJobs] = useState<JobListing[]>(INITIAL_JOBS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [conversations, setConversations] = useState<ChatConversation[]>(INITIAL_CONVERSATIONS);
  const [activeChatProfileId, setActiveChatProfileId] = useState<string>('prof-vikram');
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [guidelinesAcknowledged, setGuidelinesAcknowledged] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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
      actorName: CURRENT_USER.name,
      actorAvatar: CURRENT_USER.avatarUrl,
      actorInitials: CURRENT_USER.initials,
      actorTone: CURRENT_USER.avatarTone,
      description,
      timestamp: 'Just now',
    };
    setActivities((prev) => [newItem, ...prev]);
  };

  // Dynamic connection count derived from base + newly connected directory profiles
  const connectionCount = useMemo(() => {
    const initialConnected = INITIAL_PROFILES.filter((p) => p.connectionStatus === 'connected').length;
    const currentConnected = profiles.filter((p) => p.connectionStatus === 'connected').length;
    return CURRENT_USER.baseConnections + (currentConnected - initialConnected);
  }, [profiles]);

  const unreadMessagesCount = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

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
        (post.articleTitle && post.articleTitle.toLowerCase().includes(q))
    );
  }, [posts, searchQuery]);

  // Connect status cycles cleanly: none -> pending -> connected -> none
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

  const handleCreatePost = (payload: {
    content: string;
    imageUrl?: string;
    articleTitle?: string;
    articleSource?: string;
  }) => {
    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      authorId: CURRENT_USER.id,
      authorName: CURRENT_USER.name,
      authorRole: CURRENT_USER.designation,
      authorAvatar: CURRENT_USER.avatarUrl,
      authorInitials: CURRENT_USER.initials,
      authorTone: CURRENT_USER.avatarTone,
      timestamp: 'Just now',
      content: payload.content,
      imageUrl: payload.imageUrl,
      articleTitle: payload.articleTitle,
      articleSource: payload.articleSource,
      likes: 1,
      likedByMe: true,
      shares: 0,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    pushActivity('You published a new update to the Activity Feed.');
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
                  authorName: CURRENT_USER.name,
                  authorRole: CURRENT_USER.designation,
                  authorAvatar: CURRENT_USER.avatarUrl,
                  authorInitials: CURRENT_USER.initials,
                  authorTone: CURRENT_USER.avatarTone,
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
      navigator.clipboard.writeText(`${window.location.origin}/#post-${postId}`).catch(() => {});
    }
    showToast('Post link copied and shared');
  };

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
                  text: `Hello Aarav! Thanks for reaching out on NEXORA. How can we collaborate?`,
                  timestamp: 'Just now',
                },
              ],
        },
        ...prev,
      ];
    });

    setActiveChatProfileId(profile.id);
    setActiveTab('messaging');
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
  };

  const handleSelectConversation = (profileId: string) => {
    setActiveChatProfileId(profileId);
    setConversations((prev) =>
      prev.map((c) => (c.profileId === profileId ? { ...c, unreadCount: 0 } : c))
    );
  };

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

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleClickNotification = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    setActiveTab(item.targetTab);
  };

  const handleSelectProfileById = (profileId: string) => {
    const match = profiles.find((p) => p.id === profileId);
    if (match) {
      setSelectedProfileId(match.id);
    }
  };

  const handleOpenQuickPost = () => {
    setActiveTab('home');
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      composerInputRef.current?.focus();
    }, 60);
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        notifications={notifications}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onClickNotification={handleClickNotification}
        unreadMessagesCount={unreadMessagesCount}
        onOpenQuickPost={handleOpenQuickPost}
      />

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-5 pb-20 md:pb-12">
        {activeTab === 'home' && (
          <div className="nexora-dashboard-grid">
            <LeftSidebar
              connectionCount={connectionCount}
              profiles={profiles}
              activities={activities}
              onOpenNetwork={() => setActiveTab('network')}
              onSelectProfile={(profile) => setSelectedProfileId(profile.id)}
            />

            <FeedView
              posts={filteredPosts}
              profiles={profiles}
              searchQuery={searchQuery}
              composerInputRef={composerInputRef}
              onCreatePost={handleCreatePost}
              onToggleLike={handleToggleLike}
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

        {activeTab === 'network' && (
          <NetworkView
            profiles={profiles}
            connectionCount={connectionCount}
            searchQuery={searchQuery}
            onToggleConnect={handleToggleConnect}
            onSelectProfile={(profile) => setSelectedProfileId(profile.id)}
            onMessageProfile={(profile) => handleOpenChatWithProfile(profile)}
            onClearSearch={() => setSearchQuery('')}
          />
        )}

        {activeTab === 'jobs' && (
          <JobsView
            jobs={jobs}
            searchQuery={searchQuery}
            onApplyJob={handleApplyJob}
            onToggleSaveJob={handleToggleSaveJob}
            onClearSearch={() => setSearchQuery('')}
          />
        )}

        {activeTab === 'messaging' && (
          <MessagingView
            conversations={conversations}
            profiles={profiles}
            activeProfileId={activeChatProfileId}
            onSelectConversation={handleSelectConversation}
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
      </main>

      {/* Quiet Semantic Footer */}
      <footer className="hidden md:block border-t border-slate-800/80 py-6 mt-auto">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 NEXORA Business Network. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Feed
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('network')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('jobs')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Careers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guidelines')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Community Guidelines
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
