<<<<<<< HEAD
import { useCallback, useEffect, useState } from 'react';
=======
import { useEffect, useState } from 'react';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Clock, XCircle } from 'lucide-react';
import type { PostItem } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PlatformBadge } from '../components/PlatformBadge';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { HintAbbr } from '../components/HintAbbr';
import { ScheduleDatePicker } from '../components/ScheduleDatePicker';

export function CalendarPage({ selectedClientId }: { selectedClientId: string }) {
  const { user, can } = useAuth();
  const { notify } = useToast();
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [anchor, setAnchor] = useState(() => new Date());
  const [platformFilter, setPlatformFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [items, setItems] = useState<PostItem[]>([]);
<<<<<<< HEAD
  const [error, setError] = useState('');
  const [activePost, setActivePost] = useState<PostItem | null>(null);
  const [rescheduleTime, setRescheduleTime] = useState('');

  const timezone = user?.timezone || 'UTC';

  const load = useCallback(async () => {
    setError('');
    try {
      const params = new URLSearchParams({
        view,
        date: anchor.toISOString(),
        timezone,
      });
      if (selectedClientId) params.set('clientId', selectedClientId);
      if (platformFilter) params.set('platformType', platformFilter);
      if (statusFilter) params.set('status', statusFilter);

      const res = await apiRequest<{ items: PostItem[] }>(`/calendar?${params.toString()}`);
      setItems(res.data.items || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load calendar');
    }
  }, [view, anchor, timezone, selectedClientId, platformFilter, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);
=======
  const [activePost, setActivePost] = useState<PostItem | null>(null);
  const [rescheduleTime, setRescheduleTime] = useState('');

  async function load() {
    const params = new URLSearchParams({
      view,
      date: anchor.toISOString(),
      timezone: user?.timezone || 'UTC',
    });
    if (selectedClientId) params.set('clientId', selectedClientId);
    if (platformFilter) params.set('platformType', platformFilter);
    if (statusFilter) params.set('status', statusFilter);

    const res = await apiRequest<{ items: PostItem[] }>(`/calendar?${params.toString()}`);
    setItems(res.data.items || []);
  }

  useEffect(() => {
    load();
  }, [view, anchor, selectedClientId, platformFilter, statusFilter]);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  function shiftDate(dir: -1 | 1) {
    const next = new Date(anchor);
    if (view === 'month') next.setMonth(next.getMonth() + dir);
    else if (view === 'week') next.setDate(next.getDate() + dir * 7);
    else next.setDate(next.getDate() + dir);
    setAnchor(next);
  }

  async function handleReschedule() {
    if (!activePost || !rescheduleTime) return;
    try {
      await apiRequest(`/posts/${activePost.id}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({ scheduledAt: new Date(rescheduleTime).toISOString() }),
      });
      notify('Post rescheduled!');
      setActivePost(null);
      await load();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to reschedule post', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleCancelPost() {
    if (!activePost) return;
    try {
      await apiRequest(`/posts/${activePost.id}/cancel`, { method: 'POST' });
      notify('Scheduled post cancelled');
      setActivePost(null);
      await load();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to cancel post', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  // Build month grid cells
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const startOffset = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const monthCells = Array.from({ length: totalCells }, (_, idx) => {
    const dayNum = idx - startOffset + 1;
    if (dayNum < 1 || dayNum > daysInMonth) return null;
    const dateObj = new Date(year, month, dayNum);
    const key = dateObj.toISOString().slice(0, 10);
    const dayPosts = items.filter((p) => {
      const dt = p.scheduledAt || p.publishedAt;
      return dt && new Date(dt).toISOString().slice(0, 10) === key;
    });
    return { dayNum, key, dateObj, posts: dayPosts };
  });

  const weekStart = new Date(anchor);
  weekStart.setDate(anchor.getDate() - anchor.getDay());
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    return {
      dateObj: d,
      key,
      posts: items.filter((p) => {
        const dt = p.scheduledAt || p.publishedAt;
        return dt && new Date(dt).toISOString().slice(0, 10) === key;
      }),
    };
  });

  const todayKey = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      {/* Calendar Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => shiftDate(-1)}
            className="rounded-xl border border-slate-200 p-2 hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setAnchor(new Date())}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
          >
            Today
          </button>
          <button
            onClick={() => shiftDate(1)}
            className="rounded-xl border border-slate-200 p-2 hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <h2 className="ml-2 text-sm font-bold text-slate-900">
            {anchor.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold"
          >
<<<<<<< HEAD
            <option value="">All Meta Platforms</option>
            <option value="FACEBOOK">Facebook</option>
            <option value="INSTAGRAM">Instagram</option>
=======
            <option value="">All Platforms</option>
            <option value="FACEBOOK">Facebook</option>
            <option value="INSTAGRAM">Instagram</option>
            <option value="LINKEDIN">LinkedIn</option>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold"
          >
            <option value="">All Statuses</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="PUBLISHED">Published</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="FAILED">Failed</option>
          </select>

          <div className="flex rounded-xl bg-slate-100 p-1">
            {(['month', 'week', 'day'] as const).map((v) => (
              <HintAbbr
                key={v}
                title={
                  v === 'month'
                    ? 'Monthly calendar grid view of all scheduled and published posts'
                    : v === 'week'
                      ? '7-day weekly column schedule view'
                      : 'Detailed single-day timeline view'
                }
              >
                <button
                  onClick={() => setView(v)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize ${
                    view === v ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  {v}
                </button>
              </HintAbbr>
            ))}
          </div>
        </div>
      </div>

<<<<<<< HEAD
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      {/* MONTH GRID */}
      {view === 'month' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2.5">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
            {monthCells.map((cell, idx) =>
              cell ? (
                <div
                  key={cell.key}
                  className={`min-h-32 p-2 ${cell.key === todayKey ? 'bg-indigo-50/40' : 'bg-white'}`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        cell.key === todayKey
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-700'
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {cell.posts.map((post) => (
                      <button
                        key={post.id}
                        onClick={() => {
                          setActivePost(post);
                          setRescheduleTime(
                            post.scheduledAt ? new Date(post.scheduledAt).toISOString().slice(0, 16) : ''
                          );
                        }}
                        className={`block w-full truncate rounded-lg border px-2 py-1 text-left text-[11px] font-semibold transition hover:shadow-xs ${
                          post.status === 'PUBLISHED'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : post.status === 'PENDING_APPROVAL'
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : post.status === 'FAILED'
                                ? 'border-rose-200 bg-rose-50 text-rose-800'
                                : 'border-indigo-200 bg-indigo-50 text-indigo-800'
                        }`}
                      >
                        {post.title || post.baseCaption.slice(0, 28)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div key={`empty-${idx}`} className="min-h-32 bg-slate-50/40" />
              )
            )}
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {view === 'week' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
          {weekDays.map((day) => (
            <div key={day.key} className="min-h-64 rounded-2xl border border-slate-200 bg-white p-3">
              <div className="mb-3 border-b border-slate-100 pb-2 text-center">
                <div className="text-[11px] font-semibold text-slate-400">
                  {day.dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className="text-base font-bold text-slate-900">{day.dateObj.getDate()}</div>
              </div>
              <div className="space-y-2">
                {day.posts.map((post) => (
                  <button
                    key={post.id}
                    onClick={() => setActivePost(post)}
                    className="w-full rounded-xl border border-indigo-200 bg-indigo-50/60 p-2 text-left text-xs hover:bg-indigo-50"
                  >
                    <div className="font-bold text-slate-900 line-clamp-2">{post.title || 'Post'}</div>
                    <div className="mt-1 text-[10px] text-slate-500">
                      {new Date(post.scheduledAt || post.publishedAt || '').toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DAY VIEW */}
      {view === 'day' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
            <CalIcon className="h-4 w-4 text-indigo-600" />
            Schedule for {anchor.toDateString()} ({user?.timezone || 'UTC'})
          </div>
          {items.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No posts scheduled for this date.
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((post) => (
                <div
                  key={post.id}
                  onClick={() => setActivePost(post)}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-indigo-300"
                >
                  <div>
                    <div className="font-bold text-slate-900">{post.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{post.client?.name}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {post.destinations.map((d) => (
                      <PlatformBadge key={d.id} platform={d.platformType} size="xs" />
                    ))}
                    <StatusBadge status={post.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Post Inspect / Reschedule Modal */}
      <Modal
        open={Boolean(activePost)}
        onClose={() => setActivePost(null)}
        title={activePost?.title || 'Scheduled Post'}
        subtitle={activePost?.client?.name}
      >
        {activePost && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1.5">
                {activePost.destinations.map((d) => (
                  <PlatformBadge key={d.id} platform={d.platformType} size="xs" />
                ))}
              </div>
              <StatusBadge status={activePost.status} />
            </div>
            <p className="rounded-xl bg-slate-50 p-3 text-slate-700 leading-relaxed">
              {activePost.baseCaption}
            </p>
            {activePost.status === 'SCHEDULED' && can('posts:schedule') && (
              <div className="space-y-3 border-t border-slate-100 pt-3">
                <ScheduleDatePicker
                  value={rescheduleTime}
                  onChange={setRescheduleTime}
                  timezone={activePost.timezone || user?.timezone || 'UTC'}
                  label="Reschedule Date & Time"
                />
                <div className="flex flex-wrap gap-2">
                  <HintAbbr title="Update scheduled time in MySQL and re-enqueue the BullMQ job">
                    <button
                      onClick={handleReschedule}
                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 font-semibold text-white hover:bg-indigo-700"
                    >
                      <Clock className="h-3.5 w-3.5" /> Confirm Reschedule
                    </button>
                  </HintAbbr>
                  <HintAbbr title="Cancel pending BullMQ job so this post does not publish">
                    <button
                      onClick={handleCancelPost}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel Scheduled Post
                    </button>
                  </HintAbbr>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
