import React, { useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  MessageCircle,
  MoreHorizontal,
  Send,
  Share2,
  ThumbsUp,
  X,
} from 'lucide-react';
import { BusinessProfile, FeedPost } from '../types/nexora';
import { CURRENT_USER } from '../data/nexoraData';
import { Avatar } from './Avatar';

interface FeedViewProps {
  posts: FeedPost[];
  profiles: BusinessProfile[];
  searchQuery: string;
  composerInputRef: React.RefObject<HTMLTextAreaElement | null>;
  onCreatePost: (payload: {
    content: string;
    imageUrl?: string;
    articleTitle?: string;
    articleSource?: string;
  }) => void;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, commentText: string) => void;
  onSharePost: (postId: string) => void;
  onSendPostToChat: (post: FeedPost) => void;
  onSelectProfileById: (profileId: string) => void;
  onClearSearch: () => void;
}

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
  posts,
  searchQuery,
  composerInputRef,
  onCreatePost,
  onToggleLike,
  onAddComment,
  onSharePost,
  onSendPostToChat,
  onSelectProfileById,
  onClearSearch,
}) => {
  const [postText, setPostText] = useState('');
  const [attachMode, setAttachMode] = useState<'none' | 'photo' | 'article'>('none');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [articleTitle, setArticleTitle] = useState('');
  const [articleSource, setArticleSource] = useState('');
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>('post-1');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = postText.trim();
    if (!trimmed) return;

    onCreatePost({
      content: trimmed,
      imageUrl: attachMode === 'photo' && selectedImage ? selectedImage : undefined,
      articleTitle: attachMode === 'article' && articleTitle.trim() ? articleTitle.trim() : undefined,
      articleSource:
        attachMode === 'article' && articleTitle.trim()
          ? articleSource.trim() || 'NEXORA Industry Article · 4 min read'
          : undefined,
    });

    setPostText('');
    setAttachMode('none');
    setSelectedImage('');
    setArticleTitle('');
    setArticleSource('');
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
      {/* Create a Post Card matching NEXORA mockup */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h2 className="text-[17px] font-semibold text-slate-900 mb-3.5">Activity Feed</h2>

        <form onSubmit={handlePublish}>
          <div className="flex items-start gap-3">
            <Avatar
              src={CURRENT_USER.avatarUrl}
              alt={CURRENT_USER.name}
              initials={CURRENT_USER.initials}
              tone={CURRENT_USER.avatarTone}
              size="md"
              className="mt-0.5"
            />
            <div className="flex-1">
              <textarea
                ref={composerInputRef}
                rows={postText.length > 70 ? 3 : 1}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Add a post, business milestone, or industry insight..."
                aria-label="Write a new post"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 resize-none transition-colors"
              />
            </div>
          </div>

          {/* Optional Photo Picker Drawer */}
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
                        chosen ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-slate-200 hover:border-slate-300'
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

          {/* Optional Article Attachment Form */}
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

          {/* Composer Action Row */}
          <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 sm:gap-2">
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

      {/* Empty Search State */}
      {posts.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
          <p className="text-[15px] font-semibold text-slate-900">
            No feed updates match “{searchQuery}”
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search or explore matching professionals in My Network and Jobs.
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Reset Search
          </button>
        </div>
      ) : (
        /* Feed Post Stream */
        posts.map((post) => {
          const commentsOpen = openCommentsPostId === post.id;
          const imgBroken = Boolean(failedImages[post.id]);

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

                <button
                  type="button"
                  onClick={() => onSharePost(post.id)}
                  aria-label={`Copy link to ${post.authorName}'s post`}
                  title="Copy post link"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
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

              {/* Optional Media Image with Zero-Broken-Image Fallback */}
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

              {/* Quiet Unboxed Engagement Metadata Row */}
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

              {/* Action Bar (Like, Comment, Share, Send) */}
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

              {/* Expandable Inline Comments Drawer */}
              {commentsOpen && (
                <div className="mt-3 pt-3.5 border-t border-slate-100 space-y-3.5">
                  <form
                    onSubmit={(e) => handleCommentSubmit(e, post.id)}
                    className="flex items-center gap-2.5"
                  >
                    <Avatar
                      src={CURRENT_USER.avatarUrl}
                      alt={CURRENT_USER.name}
                      initials={CURRENT_USER.initials}
                      tone={CURRENT_USER.avatarTone}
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
