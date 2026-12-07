import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { BusinessProfile, ChatConversation } from '../types/nexora';
import { Avatar } from './Avatar';

interface MessagingViewProps {
  conversations: ChatConversation[];
  profiles: BusinessProfile[];
  activeProfileId: string;
  onSelectConversation: (profileId: string) => void;
  onSendMessage: (profileId: string, text: string) => void;
  onOpenProfile: (profile: BusinessProfile) => void;
}

export const MessagingView: React.FC<MessagingViewProps> = ({
  conversations,
  profiles,
  activeProfileId,
  onSelectConversation,
  onSendMessage,
  onOpenProfile,
}) => {
  const [draft, setDraft] = useState('');

  const activeConversation =
    conversations.find((c) => c.profileId === activeProfileId) || conversations[0];
  const activeProfile = profiles.find((p) => p.id === activeConversation?.profileId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !activeConversation) return;
    onSendMessage(activeConversation.profileId, trimmed);
    setDraft('');
  };

  return (
    <section
      aria-label="Direct Messaging"
      className="bg-white rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-[290px_minmax(0,1fr)] min-h-[540px]"
    >
      {/* Conversations List Sidebar */}
      <div className="border-b md:border-b-0 md:border-r border-slate-200 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-100">
          <h1 className="text-[17px] font-semibold text-slate-900">Messaging</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Direct conversations with your business network
          </p>
        </div>

        <ul className="divide-y divide-slate-100 overflow-y-auto max-h-[220px] md:max-h-[480px]">
          {conversations.map((conv) => {
            const person = profiles.find((p) => p.id === conv.profileId);
            if (!person) return null;
            const lastMsg = conv.messages[conv.messages.length - 1];
            const isSelected = activeConversation?.profileId === conv.profileId;

            return (
              <li key={conv.profileId}>
                <button
                  type="button"
                  onClick={() => onSelectConversation(conv.profileId)}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <Avatar
                    src={person.avatarUrl}
                    alt={person.name}
                    initials={person.initials}
                    tone={person.avatarTone}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-slate-900 truncate">
                        {person.name}
                      </span>
                      {conv.unreadCount > 0 && (
                        <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563EB] text-[10px] font-semibold text-white flex items-center justify-center font-mono-nums">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-slate-500 truncate">{person.company}</p>
                    {lastMsg && (
                      <p className="mt-1 text-xs text-slate-600 truncate">{lastMsg.text}</p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Active Chat Thread */}
      {activeConversation && activeProfile ? (
        <div className="flex flex-col h-full">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenProfile(activeProfile)}
              className="flex items-center gap-3 text-left group cursor-pointer"
            >
              <Avatar
                src={activeProfile.avatarUrl}
                alt={activeProfile.name}
                initials={activeProfile.initials}
                tone={activeProfile.avatarTone}
                size="sm"
              />
              <div>
                <h2 className="text-[14.5px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {activeProfile.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeProfile.designation} · {activeProfile.company}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenProfile(activeProfile)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
            >
              View Profile
            </button>
          </div>

          <div className="flex-1 p-5 space-y-3.5 overflow-y-auto bg-slate-50/50 max-h-[380px] md:max-h-[400px]">
            {activeConversation.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed ${
                    msg.sender === 'me'
                      ? 'bg-[#2563EB] text-white rounded-br-sm'
                      : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 text-[10.5px] text-slate-400 font-mono-nums">
                  {msg.timestamp}
                </span>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="p-4 border-t border-slate-100 bg-white flex items-center gap-2.5"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Write a message to ${activeProfile.name}...`}
              aria-label={`Message ${activeProfile.name}`}
              className="flex-1 h-10 px-4 rounded-full border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="h-10 px-4 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="flex items-center justify-center p-8 text-sm text-slate-500">
          Select a conversation to start messaging.
        </div>
      )}
    </section>
  );
};
