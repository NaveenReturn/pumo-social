<<<<<<< HEAD
import { useCallback, useEffect, useState } from 'react';
=======
import { useEffect, useState } from 'react';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { RefreshCw, XCircle, Trash2, FileText, Search, Plus } from 'lucide-react';
import type { NavPage, PostItem } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { PlatformBadge } from '../components/PlatformBadge';
import { Modal } from '../components/Modal';
import { HintAbbr } from '../components/HintAbbr';

<<<<<<< HEAD
interface PostLogRow {
  id: string;
  attemptNumber: number;
  status: string;
  message: string;
  createdAt: string;
  durationMs?: number | null;
  socialAccount?: { platformType: string; accountName: string } | null;
}

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
export function PostsPage({
  selectedClientId,
  onNavigate,
}: {
  selectedClientId: string;
  onNavigate: (page: NavPage) => void;
}) {
  const { can } = useAuth();
  const { notify } = useToast();
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
<<<<<<< HEAD
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [logsModalPost, setLogsModalPost] = useState<{ post: PostItem; logs: PostLogRow[] } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (selectedClientId) params.set('clientId', selectedClientId);
      if (statusFilter) params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await apiRequest<PostItem[]>(`/posts?${params.toString()}`);
      setPosts(res.data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [selectedClientId, statusFilter, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);
=======
  const [logsModalPost, setLogsModalPost] = useState<{ post: PostItem; logs: any[] } | null>(null);

  async function load() {
    const params = new URLSearchParams({ limit: '50' });
    if (selectedClientId) params.set('clientId', selectedClientId);
    if (statusFilter) params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());
    const res = await apiRequest<PostItem[]>(`/posts?${params.toString()}`);
    setPosts(res.data);
  }

  useEffect(() => {
    load();
  }, [selectedClientId, statusFilter]);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  async function handleCancel(postId: string) {
    try {
      await apiRequest(`/posts/${postId}/cancel`, { method: 'POST' });
      notify('Scheduled post cancelled');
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

  async function handleRetry(postId: string) {
    try {
      await apiRequest(`/posts/${postId}/retry-failed`, { method: 'POST' });
      notify('Failed destinations queued for retry');
      await load();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to retry post', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleDelete(postId: string) {
    try {
      await apiRequest(`/posts/${postId}`, { method: 'DELETE' });
      notify('Post deleted');
      await load();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to delete post', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function openLogs(post: PostItem) {
    try {
<<<<<<< HEAD
      const res = await apiRequest<PostLogRow[]>(`/posts/${post.id}/logs`);
      setLogsModalPost({ post, logs: res.data });
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to load logs', 'error');
=======
      const res = await apiRequest<any[]>(`/posts/${post.id}/logs`);
      setLogsModalPost({ post, logs: res.data });
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              placeholder="Search caption or title..."
              className="w-64 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="PUBLISHED">Published</option>
            <option value="PARTIALLY_PUBLISHED">Partially Published</option>
            <option value="FAILED">Failed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {can('posts:create') && (
          <button
            onClick={() => onNavigate('composer')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> Compose Post
          </button>
        )}
      </div>

<<<<<<< HEAD
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No posts yet. Create a new Meta post to get started.
          </div>
        ) : (
=======
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3.5">Post & Media</th>
<<<<<<< HEAD
                <th className="px-4 py-3.5">Branch</th>
=======
                <th className="px-4 py-3.5">Client</th>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                <th className="px-4 py-3.5">Destination Statuses</th>
                <th className="px-4 py-3.5">Schedule</th>
                <th className="px-4 py-3.5">Overall Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {posts.map((p) => {
                const hasFailed = p.destinations.some((d) => d.status === 'FAILED');
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-start gap-3">
                        {p.media[0] ? (
                          <img
                            src={p.media[0].mediaAsset.url}
                            alt=""
                            className="h-12 w-12 shrink-0 rounded-lg object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-400">
                            TXT
                          </div>
                        )}
                        <div className="max-w-xs">
                          <div className="font-bold text-slate-900">{p.title || 'Untitled Post'}</div>
                          <p className="mt-0.5 line-clamp-2 text-[11.5px] text-slate-500">
                            {p.baseCaption}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">{p.client?.name}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1.5">
                        {p.destinations.map((d) => (
                          <div key={d.id} className="flex items-center gap-1.5">
                            <PlatformBadge platform={d.platformType} size="xs" />
                            <StatusBadge status={d.status} />
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {p.scheduledAt ? new Date(p.scheduledAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <HintAbbr title="Inspect attempt-by-attempt API publishing logs and error details">
                          <button
                            onClick={() => openLogs(p)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </button>
                        </HintAbbr>
                        {hasFailed && can('posts:publish') && (
                          <HintAbbr title="Re-queue failed destinations in BullMQ without duplicating already published accounts">
                            <button
                              onClick={() => handleRetry(p.id)}
                              className="rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                            </button>
                          </HintAbbr>
                        )}
                        {p.status === 'SCHEDULED' && can('posts:schedule') && (
                          <HintAbbr title="Cancel pending BullMQ jobs and prevent this post from publishing">
                            <button
                              onClick={() => handleCancel(p.id)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          </HintAbbr>
                        )}
                        {can('posts:delete') && (
                          <HintAbbr title="Permanently delete this post and cancel any pending jobs">
                            <button
                              onClick={() => handleDelete(p.id)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </HintAbbr>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
<<<<<<< HEAD
        )}
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      </div>

      {/* Publishing Logs Modal */}
      <Modal
        open={Boolean(logsModalPost)}
        onClose={() => setLogsModalPost(null)}
        title={`Publishing Logs — ${logsModalPost?.post.title || 'Post'}`}
        maxWidth="max-w-2xl"
      >
        {logsModalPost && (
          <div className="space-y-2.5 text-xs">
            {logsModalPost.logs.length === 0 ? (
              <div className="py-8 text-center text-slate-400">No publishing attempts recorded yet.</div>
            ) : (
              logsModalPost.logs.map((log) => (
                <div key={log.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      Attempt #{log.attemptNumber} • {log.socialAccount?.platformType} ({log.socialAccount?.accountName})
                    </span>
                    <StatusBadge status={log.status} />
                  </div>
                  <p className="mt-1 text-slate-600">{log.message}</p>
                  <div className="mt-1 text-[10.5px] text-slate-400">
                    {new Date(log.createdAt).toLocaleString()} {log.durationMs ? `• ${log.durationMs}ms` : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
