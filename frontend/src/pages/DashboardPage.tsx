import { useEffect, useState } from 'react';
import {
  Users,
  Share2,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileEdit,
  ArrowUpRight,
  Calendar,
  Activity,
<<<<<<< HEAD
  MessageSquareText,
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
} from 'lucide-react';
import type { DashboardSummary, NavPage } from '../types';
import { apiRequest } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { PlatformBadge } from '../components/PlatformBadge';
import { SimpleGroupedBarChart } from '../components/Charts';
import { HintAbbr } from '../components/HintAbbr';

export function DashboardPage({
  selectedClientId,
  onNavigate,
}: {
  selectedClientId: string;
  onNavigate: (page: NavPage) => void;
}) {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
<<<<<<< HEAD
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const qs = selectedClientId ? `?clientId=${encodeURIComponent(selectedClientId)}` : '';
    apiRequest<DashboardSummary>(`/dashboard/summary${qs}`)
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setError('');
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedClientId]);

  if (loading) {
=======

  useEffect(() => {
    setLoading(true);
    const qs = selectedClientId ? `?clientId=${encodeURIComponent(selectedClientId)}` : '';
    apiRequest<DashboardSummary>(`/dashboard/summary${qs}`)
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, [selectedClientId]);

  if (loading || !data) {
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        ))}
      </div>
    );
  }

<<<<<<< HEAD
  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Unable to load dashboard summary.'}
      </div>
    );
  }

  const statCards = [
    { label: 'Active Branches', hint: 'Total active branch workspaces accessible to your account', value: data.cards.totalClients, icon: Users, accent: 'bg-indigo-50 text-indigo-600', page: 'clients' as NavPage },
    { label: 'Connected Accounts', hint: 'Meta accounts with valid tokens ready for publishing', value: data.cards.totalConnectedAccounts, icon: Share2, accent: 'bg-sky-50 text-sky-600', page: 'accounts' as NavPage },
    { label: 'Scheduled Posts', hint: 'Posts queued in MySQL & Redis/BullMQ for future automatic publishing', value: data.cards.totalScheduledPosts, icon: Clock, accent: 'bg-violet-50 text-violet-600', page: 'calendar' as NavPage },
    { label: 'Published Posts', hint: 'Posts successfully published to Facebook or Instagram', value: data.cards.publishedPosts, icon: CheckCircle2, accent: 'bg-emerald-50 text-emerald-600', page: 'posts' as NavPage },
    { label: 'Pending Approval', hint: 'Posts awaiting manager or branch review before scheduling', value: data.cards.pendingApprovalPosts, icon: AlertTriangle, accent: 'bg-amber-50 text-amber-600', page: 'approvals' as NavPage },
    { label: 'Draft Posts', hint: 'Unscheduled work-in-progress posts saved as drafts', value: data.cards.draftPosts, icon: FileEdit, accent: 'bg-slate-100 text-slate-600', page: 'posts' as NavPage },
  ];

  const chartData = Object.entries(data.platformStats)
    .filter(([platform]) => platform === 'FACEBOOK' || platform === 'INSTAGRAM')
    .map(([platform, stats]) => ({
      platform,
      Published: stats.published,
      Scheduled: stats.scheduled,
      Failed: stats.failed,
      Draft: stats.draft,
    }));
=======
  const statCards = [
    { label: 'Active Clients', hint: 'Total active agency client workspaces accessible to your account', value: data.cards.totalClients, icon: Users, accent: 'bg-indigo-50 text-indigo-600', page: 'clients' as NavPage },
    { label: 'Connected Accounts', hint: 'Social media accounts with valid OAuth tokens ready for publishing', value: data.cards.totalConnectedAccounts, icon: Share2, accent: 'bg-sky-50 text-sky-600', page: 'accounts' as NavPage },
    { label: 'Scheduled Posts', hint: 'Posts queued in MySQL & Redis/BullMQ for future automatic publishing', value: data.cards.totalScheduledPosts, icon: Clock, accent: 'bg-violet-50 text-violet-600', page: 'calendar' as NavPage },
    { label: 'Published Posts', hint: 'Posts successfully published to Facebook, Instagram, or LinkedIn', value: data.cards.publishedPosts, icon: CheckCircle2, accent: 'bg-emerald-50 text-emerald-600', page: 'posts' as NavPage },
    { label: 'Pending Approval', hint: 'Posts awaiting manager or client review before scheduling', value: data.cards.pendingApprovalPosts, icon: AlertTriangle, accent: 'bg-amber-50 text-amber-600', page: 'approvals' as NavPage },
    { label: 'Draft Posts', hint: 'Unscheduled work-in-progress posts saved as drafts', value: data.cards.draftPosts, icon: FileEdit, accent: 'bg-slate-100 text-slate-600', page: 'posts' as NavPage },
  ];

  const chartData = Object.entries(data.platformStats).map(([platform, stats]) => ({
    platform,
    Published: stats.published,
    Scheduled: stats.scheduled,
    Failed: stats.failed,
    Draft: stats.draft,
  }));
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <HintAbbr key={card.label} title={card.hint} className="block">
              <button
                onClick={() => onNavigate(card.page)}
                className="group w-full rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs transition hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className={`rounded-xl p-2 ${card.accent}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-indigo-500" />
                </div>
                <div className="mt-3 text-2xl font-extrabold text-slate-900">{card.value}</div>
                <div className="mt-0.5 text-xs font-medium text-slate-500">{card.label}</div>
              </button>
            </HintAbbr>
          );
        })}
      </div>

<<<<<<< HEAD
      <button
        onClick={() => onNavigate('inbox')}
        className="group flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-white p-5 text-left shadow-2xs transition hover:border-indigo-300 hover:shadow-md"
      >
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-white p-2.5 text-indigo-600 shadow-sm">
            <MessageSquareText className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Unified Inbox</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Reply to Facebook Messenger, Instagram DMs, comments, and post replies across your branches.
            </p>
          </div>
        </div>
        <span className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition group-hover:bg-indigo-700">
          Open inbox
        </span>
      </button>

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-2">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900">Platform-Wise Publishing Statistics</h2>
            <p className="text-xs text-slate-500">
<<<<<<< HEAD
              Destination status distribution across Meta (Facebook & Instagram)
=======
              Destination status distribution across Facebook, Instagram & LinkedIn
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            </p>
          </div>
          <SimpleGroupedBarChart
            data={chartData}
            labelKey="platform"
            series={[
              { key: 'Published', label: 'Published', color: '#10b981' },
              { key: 'Scheduled', label: 'Scheduled', color: '#6366f1' },
              { key: 'Failed', label: 'Failed', color: '#ef4444' },
              { key: 'Draft', label: 'Draft', color: '#94a3b8' },
            ]}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Recent Publishing Activity</h2>
          </div>
          <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
            {data.recentActivities.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">No recent activity yet.</div>
            ) : (
              data.recentActivities.map((act) => (
                <div key={act.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-slate-800">{act.post?.title || 'Post Event'}</span>
                    <StatusBadge status={act.status} />
                  </div>
                  <p className="mt-1 text-slate-600">{act.message}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-slate-400">
                    <span>{act.socialAccount?.platformType} • {act.socialAccount?.accountName}</span>
                    <span>{new Date(act.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Upcoming Scheduled Posts</h2>
          </div>
          <button onClick={() => onNavigate('calendar')} className="text-xs font-semibold text-indigo-600 hover:underline">
            Open Content Calendar →
          </button>
        </div>

<<<<<<< HEAD
        {data.upcomingPosts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
            No upcoming scheduled posts yet.
          </div>
        ) : (
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Campaign / Post</th>
<<<<<<< HEAD
                <th className="pb-3 pr-4">Branch</th>
=======
                <th className="pb-3 pr-4">Client</th>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                <th className="pb-3 pr-4">Target Accounts</th>
                <th className="pb-3 pr-4">Scheduled Time</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {data.upcomingPosts.map((post) => (
                <tr key={post.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pr-4 font-semibold text-slate-900">{post.title || 'Untitled Post'}</td>
                  <td className="py-3.5 pr-4 text-slate-600">
                    {post.client?.name} <span className="text-slate-400">({post.client?.clientCode})</span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap gap-1.5">
                      {post.destinations.map((d) => (
                        <PlatformBadge key={d.id} platform={d.platformType} size="xs" />
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 font-medium text-slate-700">
                    {post.scheduledAt ? new Date(post.scheduledAt).toLocaleString() : '—'}
                  </td>
                  <td className="py-3.5">
                    <StatusBadge status={post.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
<<<<<<< HEAD
        )}
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      </div>
    </div>
  );
}
