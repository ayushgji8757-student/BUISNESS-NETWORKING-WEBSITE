import React, { useState } from 'react';
import { Calendar, Check, Clock, MapPin, Plus, Users, Video, X } from 'lucide-react';
import { BusinessEvent, EventFormat } from '../types/nexora';

interface EventsViewProps {
  events: BusinessEvent[];
  searchQuery: string;
  onToggleRsvp: (eventId: string) => void;
  onCreateEvent: (payload: Omit<BusinessEvent, 'id' | 'attendees' | 'rsvped'>) => void;
  onClearSearch: () => void;
}

type EventFilterTab = EventFormat | 'My RSVPs';

export const EventsView: React.FC<EventsViewProps> = ({
  events,
  searchQuery,
  onToggleRsvp,
  onCreateEvent,
  onClearSearch,
}) => {
  const [filterTab, setFilterTab] = useState<EventFilterTab>('All');
  const [hostModalOpen, setHostModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [date, setDate] = useState('Jan 24, 2027');
  const [time, setTime] = useState('04:00 PM – 06:00 PM IST');
  const [location, setLocation] = useState('Bengaluru / Hybrid');
  const [format, setFormat] = useState<'In-Person' | 'Virtual'>('In-Person');
  const [topic, setTopic] = useState('Tech & Leadership');
  const [speaker, setSpeaker] = useState('');
  const [description, setDescription] = useState('');

  const filteredEvents = events.filter((evt) => {
    const matchesTab =
      filterTab === 'All'
        ? true
        : filterTab === 'My RSVPs'
        ? evt.rsvped
        : evt.format === filterTab;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      evt.title.toLowerCase().includes(q) ||
      evt.organizer.toLowerCase().includes(q) ||
      evt.location.toLowerCase().includes(q) ||
      evt.topic.toLowerCase().includes(q) ||
      evt.speaker.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    onCreateEvent({
      title: title.trim(),
      organizer: organizer.trim() || 'NEXORA Member Circle',
      date: date.trim() || 'Upcoming',
      time: time.trim() || '05:00 PM IST',
      location: location.trim() || (format === 'Virtual' ? 'Virtual Live Stream' : 'Bengaluru'),
      format,
      topic: topic.trim() || 'Business Networking',
      speaker: speaker.trim() || 'Aarav Mehta & Guest Panelists',
      description: description.trim(),
    });
    setTitle('');
    setOrganizer('');
    setSpeaker('');
    setDescription('');
    setHostModalOpen(false);
  };

  return (
    <section aria-label="Business Events and Summits" className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold text-slate-900 tracking-tight text-balance">
            Business Events & Executive Summits
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-600">
            Discover roundtables, fintech briefings, and corporate networking mixers across India and online.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter events"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
          >
            {(['All', 'In-Person', 'Virtual', 'My RSVPs'] as EventFilterTab[]).map((tab) => {
              const active = filterTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setHostModalOpen(true)}
            className="h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Host Event</span>
          </button>
        </div>
      </div>

      {/* Event Cards Grid */}
      {filteredEvents.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
          <p className="text-[15px] font-semibold text-slate-900">No events match this view</p>
          <p className="mt-1 text-xs text-slate-500">
            Switch your event filter or host a new business session for the NEXORA community.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterTab('All');
              onClearSearch();
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Show All Events
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredEvents.map((evt) => (
            <article
              key={evt.id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm flex flex-col"
            >
              <div className="h-2 nexora-banner-gradient" />

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-600">{evt.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    {evt.format === 'Virtual' ? (
                      <Video className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    )}
                    {evt.format}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{evt.organizer}</span>
                </div>

                <h2 className="mt-2 text-[18px] font-semibold text-slate-900 leading-snug text-balance">
                  {evt.title}
                </h2>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2 font-mono-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{evt.date}</span>
                    <span aria-hidden="true">·</span>
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{evt.time}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{evt.location}</span>
                  </p>
                </div>

                <p className="mt-3.5 text-[13.5px] text-slate-700 leading-relaxed flex-1">
                  {evt.description}
                </p>

                <p className="mt-3 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Speakers:</span> {evt.speaker}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-mono-nums">
                    <Users className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    {evt.attendees} attending
                  </span>

                  <button
                    type="button"
                    onClick={() => onToggleRsvp(evt.id)}
                    className={`h-9 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      evt.rsvped
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                    }`}
                  >
                    {evt.rsvped && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{evt.rsvped ? 'Registered' : 'RSVP Now'}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Host Event Modal */}
      {hostModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="host-event-title"
          onClick={() => setHostModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="host-event-title" className="text-[18px] font-semibold text-slate-900">
                Host a NEXORA Event
              </h2>
              <button
                type="button"
                onClick={() => setHostModalOpen(false)}
                aria-label="Close host event modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="evt-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Title
                </label>
                <input
                  id="evt-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Bengaluru Enterprise AI Founders Breakfast"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="evt-organizer" className="block text-xs font-semibold text-slate-700 mb-1">
                    Organizer
                  </label>
                  <input
                    id="evt-organizer"
                    type="text"
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    placeholder="Organization or host group"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="evt-format" className="block text-xs font-semibold text-slate-700 mb-1">
                    Format
                  </label>
                  <select
                    id="evt-format"
                    value={format}
                    onChange={(e) => setFormat(e.target.value as 'In-Person' | 'Virtual')}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="In-Person">In-Person</option>
                    <option value="Virtual">Virtual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="evt-date" className="block text-xs font-semibold text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    id="evt-date"
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="evt-time" className="block text-xs font-semibold text-slate-700 mb-1">
                    Time
                  </label>
                  <input
                    id="evt-time"
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="evt-location" className="block text-xs font-semibold text-slate-700 mb-1">
                    Venue / Platform
                  </label>
                  <input
                    id="evt-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="evt-topic" className="block text-xs font-semibold text-slate-700 mb-1">
                    Topic
                  </label>
                  <input
                    id="evt-topic"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="evt-speaker" className="block text-xs font-semibold text-slate-700 mb-1">
                  Featured Speaker(s)
                </label>
                <input
                  id="evt-speaker"
                  type="text"
                  value={speaker}
                  onChange={(e) => setSpeaker(e.target.value)}
                  placeholder="Names and roles of keynote speakers"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="evt-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Description
                </label>
                <textarea
                  id="evt-desc"
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Agenda highlights and who should attend..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setHostModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
