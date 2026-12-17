import { useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCheck,
  ChevronDown,
  Clock3,
  CornerDownRight,
  AtSign,
  MessageCircle,
  MessageSquareText,
  Search,
  Send,
  UserRound,
} from 'lucide-react';
import type { ClientItem } from '../types';
import { getBranchOptionLabel } from '../utils/branchLocation';

type InboxChannel = 'Messenger' | 'Instagram DM' | 'Comment' | 'Post reply';
type InboxFilter = 'All' | 'Unread' | InboxChannel;

interface InboxMessage {
  id: string;
  text: string;
  time: string;
  from: 'customer' | 'team';
}

interface InboxConversation {
  id: string;
  branchId: string;
  customer: string;
  handle: string;
  channel: InboxChannel;
  account: string;
  preview: string;
  time: string;
  unread: boolean;
  resolved: boolean;
  postContext?: string;
  messages: InboxMessage[];
}

const initialConversations: InboxConversation[] = [
  {
    id: 'msg-1',
    branchId: 'cl_1',
    customer: 'Ananya R.',
    handle: '@ananya.r',
    channel: 'Messenger',
    account: 'Pumo Technovation Gandhipuram',
    preview: 'Hi! Is the new batch available this weekend?',
    time: '2m',
    unread: true,
    resolved: false,
    messages: [
      { id: 'm1', text: 'Hi! Is the new batch available this weekend?', time: '10:42 AM', from: 'customer' },
    ],
  },
  {
    id: 'msg-2',
    branchId: 'cl_2',
    customer: 'Karthik M.',
    handle: '@karthik.m',
    channel: 'Instagram DM',
    account: 'Pumo Technovation Race Course',
    preview: 'Could you share the course fee details?',
    time: '12m',
    unread: true,
    resolved: false,
    messages: [
      { id: 'm2', text: 'Hello, I saw your course announcement.', time: '10:25 AM', from: 'customer' },
      { id: 'm3', text: 'Could you share the course fee details?', time: '10:31 AM', from: 'customer' },
    ],
  },
  {
    id: 'msg-3',
    branchId: 'cl_3',
    customer: 'Meena S.',
    handle: '@meena_s',
    channel: 'Comment',
    account: 'Pumo Technovation Malumichampatti',
    preview: 'Do you provide placement assistance?',
    time: '28m',
    unread: true,
    resolved: false,
    postContext: 'Your future in tech starts here. Admissions are open!',
    messages: [
      { id: 'm4', text: 'Do you provide placement assistance?', time: '10:14 AM', from: 'customer' },
    ],
  },
  {
    id: 'msg-4',
    branchId: 'cl_4',
    customer: 'Rahul P.',
    handle: '@rahul.p',
    channel: 'Post reply',
    account: 'Pumo Technovation Saravanampatti',
    preview: 'Thanks for sharing the location!',
    time: '1h',
    unread: false,
    resolved: false,
    postContext: 'Find us at our Saravanampatti branch. Visit us today.',
    messages: [
      { id: 'm5', text: 'Is parking available near the branch?', time: '9:15 AM', from: 'customer' },
      { id: 'm6', text: 'Yes, visitor parking is available beside the main entrance.', time: '9:27 AM', from: 'team' },
      { id: 'm7', text: 'Thanks for sharing the location!', time: '9:40 AM', from: 'customer' },
    ],
  },
  {
    id: 'msg-5',
    branchId: 'cl_5',
    customer: 'Divya K.',
    handle: '@divya.k',
    channel: 'Instagram DM',
    account: 'Pumo Technovation Thudiyalur',
    preview: 'I would like to book a campus tour.',
    time: '2h',
    unread: false,
    resolved: false,
    messages: [
      { id: 'm8', text: 'I would like to book a campus tour.', time: '8:34 AM', from: 'customer' },
    ],
  },
  {
    id: 'msg-6',
    branchId: 'cl_6',
    customer: 'Vignesh T.',
    handle: '@vignesh.t',
    channel: 'Messenger',
    account: 'Pumo Technovation Vadapalani',
    preview: 'What are your weekday timings?',
    time: 'Yesterday',
    unread: false,
    resolved: true,
    messages: [
      { id: 'm9', text: 'What are your weekday timings?', time: 'Yesterday, 4:18 PM', from: 'customer' },
      { id: 'm10', text: 'We are open from 9 AM to 6 PM, Monday to Saturday.', time: 'Yesterday, 4:26 PM', from: 'team' },
    ],
  },
  {
    id: 'msg-7',
    branchId: 'cl_7',
    customer: 'Priya N.',
    handle: '@priya.n',
    channel: 'Comment',
    account: 'Pumo Technovation Velacherry',
    preview: 'Congratulations to the whole team!',
    time: 'Yesterday',
    unread: false,
    resolved: false,
    postContext: 'Celebrating our students and their latest achievements.',
    messages: [
      { id: 'm11', text: 'Congratulations to the whole team!', time: 'Yesterday, 2:05 PM', from: 'customer' },
    ],
  },
];

const filters: InboxFilter[] = ['All', 'Unread', 'Messenger', 'Instagram DM', 'Comment', 'Post reply'];

function ChannelIcon({ channel, className = 'h-4 w-4' }: { channel: InboxChannel; className?: string }) {
  if (channel === 'Instagram DM') return <AtSign className={className} />;
  if (channel === 'Post reply') return <CornerDownRight className={className} />;
  return <MessageCircle className={className} />;
}

function channelStyle(channel: InboxChannel) {
  if (channel === 'Messenger') return 'bg-blue-50 text-blue-600';
  if (channel === 'Instagram DM') return 'bg-pink-50 text-pink-600';
  if (channel === 'Post reply') return 'bg-violet-50 text-violet-600';
  return 'bg-emerald-50 text-emerald-600';
}

export function InboxPage({
  clients,
  clientsLoading,
  selectedClientId,
  onSelectBranch,
}: {
  clients: ClientItem[];
  clientsLoading: boolean;
  selectedClientId: string;
  onSelectBranch: (branchId: string) => void;
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState(initialConversations[0]?.id || '');
  const [filter, setFilter] = useState<InboxFilter>('All');
  const [search, setSearch] = useState('');
  const [reply, setReply] = useState('');
  const branchFilter = selectedClientId;

  const visibleConversations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return conversations.filter((item) => {
      const matchesBranch = !branchFilter || item.branchId === branchFilter;
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Unread' ? item.unread : item.channel === filter);
      const matchesSearch =
        !query ||
        `${item.customer} ${item.handle} ${item.account} ${item.preview} ${item.postContext || ''}`
          .toLowerCase()
          .includes(query);
      return matchesBranch && matchesFilter && matchesSearch;
    });
  }, [branchFilter, conversations, filter, search]);
  const activeConversation =
    visibleConversations.find((item) => item.id === activeId) || visibleConversations[0];

  function selectConversation(conversation: InboxConversation) {
    setActiveId(conversation.id);
    setConversations((items) =>
      items.map((item) => (item.id === conversation.id ? { ...item, unread: false } : item))
    );
  }

  function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = reply.trim();
    if (!text || !activeConversation) return;
    const sentAt = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setConversations((items) =>
      items.map((item) =>
        item.id === activeConversation.id
          ? {
              ...item,
              preview: text,
              time: 'Now',
              messages: [...item.messages, { id: `reply-${Date.now()}`, text, time: sentAt, from: 'team' }],
            }
          : item
      )
    );
    setReply('');
  }

  function toggleResolved() {
    if (!activeConversation) return;
    setConversations((items) =>
      items.map((item) =>
        item.id === activeConversation.id ? { ...item, resolved: !item.resolved } : item
      )
    );
  }

  const unreadCount = conversations.filter((item) => item.unread).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">All conversations</h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
              {unreadCount} unread
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Messages and engagement from your connected social accounts.</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600">
          <span className="text-slate-400">Branch</span>
          {clientsLoading ? (
            <div
              role="status"
              aria-label="Loading branch options"
              className="h-5 w-40 animate-pulse rounded bg-slate-200"
            />
          ) : (
            <>
              <select
                value={branchFilter}
                onChange={(event) => onSelectBranch(event.target.value)}
                className="max-w-64 bg-transparent font-semibold text-slate-800 outline-none"
              >
                <option value="">All branches</option>
                {clients.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {getBranchOptionLabel(branch)}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </>
          )}
        </div>
      </div>

      <div className="grid min-h-[620px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:grid-cols-[350px_minmax(0,1fr)]">
        <section className="flex min-h-[620px] flex-col border-b border-slate-200 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-100 p-4">
            <label className="relative block">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search people or messages"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none transition focus:border-indigo-400 focus:bg-white"
              />
            </label>
            <div className="mt-3 flex gap-1 overflow-x-auto pb-0.5">
              {filters.map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition ${
                    filter === item
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {item === 'Comment' ? 'Comments' : item === 'Post reply' ? 'Post replies' : item}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {visibleConversations.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <MessageSquareText className="mx-auto h-7 w-7 text-slate-300" />
                <p className="mt-2 text-xs font-semibold text-slate-600">No conversations found</p>
                <p className="mt-1 text-[11px] text-slate-400">Try another branch, filter, or search.</p>
              </div>
            ) : visibleConversations.map((item) => (
              <button
                key={item.id}
                onClick={() => selectConversation(item)}
                className={`flex w-full gap-3 border-b border-slate-100 px-4 py-3.5 text-left transition hover:bg-slate-50 ${
                  activeId === item.id ? 'bg-indigo-50/60' : 'bg-white'
                }`}
              >
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                  {item.customer.split(' ').map((part) => part[0]).join('').replace('.', '')}
                  <span className={`absolute -bottom-0.5 -right-0.5 rounded-full p-1 ${channelStyle(item.channel)}`}>
                    <ChannelIcon channel={item.channel} className="h-3 w-3" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`truncate text-xs ${item.unread ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                      {item.customer}
                    </span>
                    <span className="shrink-0 text-[10px] text-slate-400">{item.time}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-400">{item.account}</div>
                  <div className={`mt-1 truncate text-[11px] ${item.unread ? 'font-semibold text-slate-700' : 'text-slate-500'}`}>
                    {item.preview}
                  </div>
                </div>
                {item.unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />}
              </button>
            ))}
          </div>
        </section>

        {activeConversation ? (
          <section className="flex min-h-[620px] min-w-0 flex-col">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <UserRound className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-900">{activeConversation.customer}</div>
                  <div className="truncate text-[11px] text-slate-500">
                    {activeConversation.handle} · {activeConversation.account}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${channelStyle(activeConversation.channel)}`}>
                  <ChannelIcon channel={activeConversation.channel} className="h-3.5 w-3.5" />
                  {activeConversation.channel}
                </span>
                <button
                  onClick={toggleResolved}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition ${
                    activeConversation.resolved
                      ? 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  {activeConversation.resolved ? <Clock3 className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                  {activeConversation.resolved ? 'Reopen' : 'Resolve'}
                </button>
              </div>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 px-4 py-5 sm:px-7">
              <div className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-medium text-slate-400 shadow-2xs">
                <Clock3 className="h-3 w-3" /> Conversation · {activeConversation.account}
              </div>
              {activeConversation.postContext && (
                <div className="mx-auto max-w-md rounded-xl border border-violet-100 bg-violet-50/70 p-3">
                  <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-violet-600">
                    <MessageSquareText className="h-3 w-3" />
                    {activeConversation.channel === 'Comment' ? 'Comment on post' : 'Post'}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">{activeConversation.postContext}</p>
                </div>
              )}
              {activeConversation.messages.map((message) => (
                <div key={message.id} className={`flex ${message.from === 'team' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[82%] rounded-2xl px-4 py-2.5 shadow-2xs sm:max-w-[70%] ${
                    message.from === 'team'
                      ? 'rounded-br-md bg-indigo-600 text-white'
                      : 'rounded-bl-md border border-slate-200 bg-white text-slate-700'
                  }`}>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed">{message.text}</p>
                    <div className={`mt-1.5 flex items-center justify-end gap-1 text-[9px] ${
                      message.from === 'team' ? 'text-indigo-100' : 'text-slate-400'
                    }`}>
                      {message.time}
                      {message.from === 'team' && <CheckCheck className="h-3 w-3" />}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendReply} className="border-t border-slate-100 bg-white p-4 sm:p-5">
              <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 focus-within:border-indigo-300">
                <textarea
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  rows={2}
                  placeholder="Write a reply…"
                  className="max-h-32 min-h-12 flex-1 resize-y bg-transparent px-2 py-1.5 text-xs text-slate-700 outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!reply.trim()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <Send className="h-3.5 w-3.5" /> Reply
                </button>
              </div>
              <p className="mt-2 text-[10px] text-slate-400">
                Demo preview: replies are shown here locally and are not sent to social platforms.
              </p>
            </form>
          </section>
        ) : (
          <section className="flex min-h-[420px] items-center justify-center">
            <div className="text-center">
              <MessageSquareText className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-xs font-semibold text-slate-600">Select a conversation</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
