import React, { useState } from 'react';
import {
  BarChart2,
  Bookmark,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Send,
  Share2,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { BusinessProfile, FeedPost, PostPoll, UserProfile } from '../types/nexora';
import { Avatar } from './Avatar';

interface FeedViewProps {
  user: UserProfile;
  posts: FeedPost[];
  profiles: BusinessProfile[];
  searchQuery: string;
  composerInputRef: React.RefObject<HTMLTextAreaElement | null>;
  onCreatePost: (payload: {
    content: string;
    imageUrl?: string;
    articleTitle?: string;
    articleSource?: string;
    poll?: PostPoll;
  }) => void;
  onToggleLike: (postId: string) => void;
  onToggleSavePost: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onAddComment: (postId: string, commentText: string) => void;
  onSharePost: (postId: string) => void;
  onSendPostToChat: (post: FeedPost) => void;
  onSelectProfileById: (profileId: string) => void;
  onClearSearch: () => void;
}

type FeedFilter = 'all' | 'media' | 'insights' | 'saved';

const SAMPLE_ATTACH_IMAGES = [
  {
    label: 'Executive Workspace',
    url: '/src/assets/images/feed_office_executive_1795806813680.jpg',
  },
  {
    label: 'Leadership Summit',
    url: '/src/assets/images/feed_summit_panel_1795806813946.jpg',
  },
];

export const FeedView: React.FC<FeedViewProps> = ({
  user,
  posts,
  searchQuery,
  composerInputRef,
  onCreatePost,
  onToggleLike,
  onToggleSavePost,
  onDeletePost,
  onVotePoll,
  onAddComment,
  onSharePost,
  onSendPostToChat,
  onSelectProfileById,
  onClearSearch,
}) => {
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('all');
  const [postText, setPostText] = useState('');
  const [attachMode, setAttachMode] = useState<'none' | 'photo' | 'article' | 'poll'>('none');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [articleTitle, setArticleTitle] = useState('');
  const [articleSource, setArticleSource] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptionA, setPollOptionA] = useState('');
  const [pollOptionB, setPollOptionB] = useState('');
  const [pollOptionC, setPollOptionC] = useState('');
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>('post-1');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visiblePosts = posts.filter((p) => {
    if (feedFilter === 'media') return Boolean(p.imageUrl);
    if (feedFilter === 'insights') return Boolean(p.articleTitle || p.poll);
    if (feedFilter === 'saved') return Boolean(p.savedByMe);
    return true;
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = postText.trim();
    if (!trimmed) return;

    let createdPoll: PostPoll | undefined;
    if (attachMode === 'poll' && pollQuestion.trim()) {
      const options = [pollOptionA, pollOptionB, pollOptionC]
        .map((opt) => opt.trim())
        .filter(Boolean)
        .map((label, idx) => ({
          id: `opt-${Date.now()}-${idx}`,
          label,
          votes: 0,
        }));
      if (options.length >= 2) {
        createdPoll = {
          question: pollQuestion.trim(),
          options,
        };
      }
    }

    onCreatePost({
      content: trimmed,
      imageUrl: attachMode === 'photo' && selectedImage ? selectedImage : undefined,
      articleTitle: attachMode === 'article' && articleTitle.trim() ? articleTitle.trim() : undefined,
      articleSource:
        attachMode === 'article' && articleTitle.trim()
          ? articleSource.trim() || 'NEXORA Industry Article · 4 min read'
          : undefined,
      poll: createdPoll,
    });

    setPostText('');
    setAttachMode('none');
    setSelectedImage('');
    setArticleTitle('');
    setArticleSource('');
    setPollQuestion('');
    setPollOptionA('');
    setPollOptionB('');
    setPollOptionC('');
    setFeedFilter('all');
  };

  const handleCommentSubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const draft = (commentDrafts[postId] || '').trim();
    if (!draft) return;
    onAddComment(postId, draft);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <section aria-label="Activity Feed" className="space-y-4">
      {/* Create a Post Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <h2 className="text-[17px] font-semibold text-slate-900">Activity Feed</h2>

          {/* Segmented Feed Filter */}
          <div
            role="tablist"
            aria-label="Filter feed posts"
            className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'media', label: 'Media' },
                { id: 'insights', label: 'Polls & Articles' },
                { id: 'saved', label: 'Saved' },
              ] as { id: FeedFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={feedFilter === tab.id}
                onClick={() => setFeedFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  feedFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handlePublish}>
          <div className="flex items-start gap-3">
            <Avatar
              src={user.avatarUrl}
              alt={user.name}
              initials={user.initials}
              tone={user.avatarTone}
              size="md"
              className="mt-0.5"
            />
            <div className="flex-1">
              <textarea
                ref={composerInputRef}
                rows={postText.length > 70 ? 3 : 1}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Add a post, business milestone, or executive poll..."
                aria-label="Write a new post"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 resize-none transition-colors"
              />
            </div>
          </div>

          {/* Photo Picker Drawer */}
          {attachMode === 'photo' && (
            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">Select a corporate photo</span>
                <button
                  type="button"
                  onClick={() => {
                    setAttachMode('none');
                    setSelectedImage('');
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Cancel photo attachment"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {SAMPLE_ATTACH_IMAGES.map((img) => {
                  const chosen = selectedImage === img.url;
                  return (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setSelectedImage(chosen ? '' : img.url)}
                      className={`group relative rounded-xl overflow-hidden border-2 text-left transition-all cursor-pointer ${
                        chosen
                          ? 'border-blue-600 ring-2 ring-blue-600/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-24 object-cover"
                      />
                      <span className="block px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white">
                        {img.label} {chosen ? '· Selected' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Article Attachment Form */}
          {attachMode === 'article' && (
            <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Attach an industry article</span>
                <button
                  type="button"
                  onClick={() => {
                    setAttachMode('none');
                    setArticleTitle('');
                    setArticleSource('');
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Cancel article attachment"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={articleTitle}
                onChange={(e) => setArticleTitle(e.target.value)}
                placeholder="Article headline (e.g., Q4 Enterprise SaaS Benchmarks)"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                value={articleSource}
                onChange={(e) => setArticleSource(e.target.value)}
                placeholder="Publication & read time (optional)"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {/* Interactive Poll Builder */}
          {attachMode === 'poll' && (
            <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Create a live network poll</span>
                <button
                  type="button"
                  onClick={() => {
                    setAttachMode('none');
                    setPollQuestion('');
                    setPollOptionA('');
                    setPollOptionB('');
                    setPollOptionC('');
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Cancel poll creation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="Poll question (e.g., Biggest B2B growth channel in 2027?)"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={pollOptionA}
                  onChange={(e) => setPollOptionA(e.target.value)}
                  placeholder="Option 1"
                  className="h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  value={pollOptionB}
                  onChange={(e) => setPollOptionB(e.target.value)}
                  placeholder="Option 2"
                  className="h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  value={pollOptionC}
                  onChange={(e) => setPollOptionC(e.target.value)}
                  placeholder="Option 3 (optional)"
                  className="h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}

          {/* Composer Action Row */}
          <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => setAttachMode((m) => (m === 'photo' ? 'none' : 'photo'))}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  attachMode === 'photo'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <span>Media</span>
              </button>

              <button
                type="button"
                onClick={() => setAttachMode((m) => (m === 'article' ? 'none' : 'article'))}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  attachMode === 'article'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <FileText className="w-4 h-4 text-violet-600" aria-hidden="true" />
                <span>Article</span>
              </button>

              <button
                type="button"
                onClick={() => setAttachMode((m) => (m === 'poll' ? 'none' : 'poll'))}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  attachMode === 'poll'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <BarChart2 className="w-4 h-4 text-cyan-600" aria-hidden="true" />
                <span>Poll</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={!postText.trim()}
              className="px-5 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Send
            </button>
          </div>
        </form>
      </div>

      {/* Empty Filter / Search State */}
      {visiblePosts.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
          <p className="text-[15px] font-semibold text-slate-900">
            {searchQuery
              ? `No feed updates match “${searchQuery}”`
              : feedFilter === 'saved'
              ? 'No saved posts yet'
              : 'No posts match this filter'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Reset the feed filter or search query to explore all business updates.
          </p>
          <button
            type="button"
            onClick={() => {
              setFeedFilter('all');
              onClearSearch();
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Show All Updates
          </button>
        </div>
      ) : (
        /* Feed Post Stream */
        visiblePosts.map((post) => {
          const commentsOpen = openCommentsPostId === post.id;
          const imgBroken = Boolean(failedImages[post.id]);
          const isOwnPost = post.authorId === user.id;
          const totalPollVotes = post.poll
            ? post.poll.options.reduce((sum, opt) => sum + opt.votes, 0)
            : 0;

          return (
            <article key={post.id} className="bg-white rounded-2xl p-5 shadow-sm">
              {/* Post Author Header */}
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectProfileById(post.authorId)}
                  className="flex items-center gap-3 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg"
                >
                  <Avatar
                    src={post.authorAvatar}
                    alt={post.authorName}
                    initials={post.authorInitials}
                    tone={post.authorTone}
                    size="md"
                  />
                  <div>
                    <h3 className="text-[14.5px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-tight">
                      {post.authorName}
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-slate-500">
                      <span>{post.authorRole}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-nums">{post.timestamp}</span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleSavePost(post.id)}
                    aria-label={post.savedByMe ? 'Remove from saved posts' : 'Save post'}
                    title={post.savedByMe ? 'Saved' : 'Save post'}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                      post.savedByMe
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${post.savedByMe ? 'fill-blue-600' : ''}`} />
                  </button>

                  {isOwnPost && (
                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      aria-label="Delete your post"
                      title="Delete post"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Post Body Text */}
              <p className="mt-3.5 text-[14.5px] text-slate-800 leading-relaxed whitespace-pre-line">
                {post.content}
              </p>

              {/* Optional Article Preview Block */}
              {post.articleTitle && (
                <div className="mt-3.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
                  <p className="text-[14px] font-semibold text-slate-900 leading-snug">
                    {post.articleTitle}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{post.articleSource}</p>
                </div>
              )}

              {/* Optional Interactive Poll Block */}
              {post.poll && (
                <div className="mt-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                  <p className="text-[13.5px] font-semibold text-slate-900 leading-snug">
                    {post.poll.question}
                  </p>

                  <div className="space-y-2">
                    {post.poll.options.map((opt) => {
                      const pct =
                        totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;
                      const isVoted = post.poll?.votedOptionId === opt.id;
                      const showResults = Boolean(post.poll?.votedOptionId);

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onVotePoll(post.id, opt.id)}
                          className={`relative w-full text-left rounded-lg border px-3.5 py-2 overflow-hidden transition-colors cursor-pointer ${
                            isVoted
                              ? 'border-blue-600 bg-white'
                              : 'border-slate-200 bg-white hover:border-blue-400'
                          }`}
                        >
                          {showResults && (
                            <span
                              className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                                isVoted ? 'bg-blue-100/90' : 'bg-slate-100'
                              }`}
                              style={{ width: `${pct}%` }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative flex items-center justify-between gap-2 text-xs">
                            <span className={`font-medium ${isVoted ? 'text-blue-900' : 'text-slate-800'}`}>
                              {opt.label}
                              {isVoted ? ' · Your vote' : ''}
                            </span>
                            {showResults && (
                              <span className="font-mono-nums font-semibold text-slate-700 shrink-0">
                                {pct}%
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-slate-500 font-mono-nums">
                    {totalPollVotes} {totalPollVotes === 1 ? 'vote' : 'votes'} ·{' '}
                    {post.poll.votedOptionId ? 'Click another option to update vote' : 'Select an option to vote'}
                  </p>
                </div>
              )}

              {/* Optional Media Image */}
              {post.imageUrl && (
                <figure className="mt-4 overflow-hidden rounded-xl bg-slate-100">
                  {!imgBroken ? (
                    <img
                      src={post.imageUrl}
                      alt={post.imageCaption || `${post.authorName}'s business update`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [post.id]: true,
                        }))
                      }
                      className="w-full max-h-[360px] object-cover object-center"
                    />
                  ) : (
                    <div className="h-48 nexora-banner-gradient flex items-center justify-center p-6 text-white text-center">
                      <p className="text-sm font-semibold">
                        {post.imageCaption || 'Corporate Update Media'}
                      </p>
                    </div>
                  )}
                </figure>
              )}

              {/* Engagement Metadata Row */}
              <div className="mt-3.5 pt-2.5 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-nums font-medium text-slate-700">{post.likes}</span>
                  <span>Likes</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenCommentsPostId((curr) => (curr === post.id ? null : post.id))
                    }
                    className="hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="font-mono-nums">{post.comments.length}</span>{' '}
                    {post.comments.length === 1 ? 'Comment' : 'Comments'}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>
                    <span className="font-mono-nums">{post.shares}</span> Shares
                  </span>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-2 pt-2 border-t border-slate-100 grid grid-cols-4 gap-1">
                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  aria-pressed={post.likedByMe}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    post.likedByMe
                      ? 'text-[#2563EB] bg-blue-50/70'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <ThumbsUp
                    className={`w-4 h-4 ${post.likedByMe ? 'fill-blue-600 text-blue-600' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{post.likedByMe ? 'Liked' : 'Like'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOpenCommentsPostId((curr) => (curr === post.id ? null : post.id))
                  }
                  aria-expanded={commentsOpen}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    commentsOpen
                      ? 'text-slate-900 bg-slate-100'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Comment</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSharePost(post.id)}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs sm:text-[13px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>Share</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSendPostToChat(post)}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs sm:text-[13px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send</span>
                </button>
              </div>

              {/* Inline Comments Drawer */}
              {commentsOpen && (
                <div className="mt-3 pt-3.5 border-t border-slate-100 space-y-3.5">
                  <form
                    onSubmit={(e) => handleCommentSubmit(e, post.id)}
                    className="flex items-center gap-2.5"
                  >
                    <Avatar
                      src={user.avatarUrl}
                      alt={user.name}
                      initials={user.initials}
                      tone={user.avatarTone}
                      size="xs"
                    />
                    <input
                      type="text"
                      value={commentDrafts[post.id] || ''}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      placeholder="Add a professional comment..."
                      aria-label={`Comment on ${post.authorName}'s post`}
                      className="flex-1 h-9 px-3.5 rounded-full border border-slate-200 bg-slate-50 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={!(commentDrafts[post.id] || '').trim()}
                      className="px-3.5 h-9 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Reply
                    </button>
                  </form>

                  {post.comments.length > 0 && (
                    <ul className="space-y-3">
                      {post.comments.map((comment) => (
                        <li key={comment.id} className="flex items-start gap-2.5">
                          <Avatar
                            src={comment.authorAvatar}
                            alt={comment.authorName}
                            initials={comment.authorInitials}
                            tone={comment.authorTone}
                            size="xs"
                            className="mt-0.5"
                          />
                          <div className="flex-1 bg-slate-50 rounded-xl px-3.5 py-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900">
                                {comment.authorName}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono-nums">
                                {comment.timestamp}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">{comment.authorRole}</p>
                            <p className="mt-1 text-[13px] text-slate-700 leading-snug">
                              {comment.text}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </article>
          );
        })
      )}
    </section>
  );
};
