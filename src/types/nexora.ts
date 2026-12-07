export type NavTab = 'home' | 'network' | 'jobs' | 'messaging' | 'guidelines';

export type ConnectionStatus = 'none' | 'pending' | 'connected';

export type IndustryCategory = 'All' | 'Tech & SaaS' | 'Finance' | 'Marketing' | 'Leadership';

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  summary: string;
}

export interface BusinessProfile {
  id: string;
  name: string;
  designation: string;
  company: string;
  location: string;
  industry: Exclude<IndustryCategory, 'All'>;
  avatarUrl?: string;
  initials: string;
  avatarTone: string;
  mutualConnections: number;
  totalConnections: number;
  connectionStatus: ConnectionStatus;
  bio: string;
  skills: string[];
  experience: ExperienceItem[];
  recommended?: boolean;
}

export interface PostComment {
  id: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  authorInitials: string;
  authorTone: string;
  text: string;
  timestamp: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  authorInitials: string;
  authorTone: string;
  timestamp: string;
  content: string;
  imageUrl?: string;
  imageCaption?: string;
  articleTitle?: string;
  articleSource?: string;
  likes: number;
  likedByMe: boolean;
  shares: number;
  comments: PostComment[];
}

export interface ActivityItem {
  id: string;
  actorName: string;
  actorAvatar?: string;
  actorInitials: string;
  actorTone: string;
  description: string;
  timestamp: string;
}

export interface NewsItem {
  id: string;
  headline: string;
  category: string;
  timestamp: string;
  readers: string;
  summary: string;
  keyTakeaway: string;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: 'Hybrid' | 'On-site' | 'Remote';
  salaryRange: string;
  experience: string;
  postedAt: string;
  department: string;
  description: string;
  requirements: string[];
  applied: boolean;
  saved: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  unread: boolean;
  targetTab: NavTab;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
}

export interface ChatConversation {
  profileId: string;
  unreadCount: number;
  messages: ChatMessage[];
}
