import { useEffect, useState } from 'react';
import { Download, RefreshCw, AlertCircle } from 'lucide-react';
import type { AnalyticsReport, ClientItem } from '../types';
import { apiRequest, downloadFile } from '../services/api';
import { useToast } from '../context/ToastContext';
import { PlatformBadge } from '../components/PlatformBadge';
import { SimpleGroupedBarChart, SimpleTrendChart } from '../components/Charts';
import { HintAbbr } from '../components/HintAbbr';
<<<<<<< HEAD
import { getBranchOptionLabel } from '../utils/branchLocation';
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

export function AnalyticsPage({
  clients,
  selectedClientId,
}: {
  clients: ClientItem[];
  selectedClientId: string;
}) {
  const { notify } = useToast();
<<<<<<< HEAD
  const [manualClientId, setManualClientId] = useState('');
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);

  const clientId = selectedClientId || manualClientId || clients[0]?.id || '';

  useEffect(() => {
    if (!clientId) return;
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError('');
      apiRequest<AnalyticsReport>(`/analytics/clients/${clientId}`)
        .then((res) => {
          if (active) setReport(res.data);
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : 'Failed to load analytics report');
          setReport(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
=======
  const [clientId, setClientId] = useState(selectedClientId || clients[0]?.id || '');
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (selectedClientId) setClientId(selectedClientId);
    else if (!clientId && clients[0]) setClientId(clients[0].id);
  }, [selectedClientId, clients]);

  async function load() {
    if (!clientId) return;
    const res = await apiRequest<AnalyticsReport>(`/analytics/clients/${clientId}`);
    setReport(res.data);
  }

  useEffect(() => {
    load();
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  }, [clientId]);

  async function handleSync() {
    if (!clientId) return;
    setSyncing(true);
    try {
      await apiRequest(`/analytics/clients/${clientId}/sync`, { method: 'POST' });
      notify('Analytics sync job queued in BullMQ');
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to sync analytics', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    } finally {
      setSyncing(false);
    }
  }

<<<<<<< HEAD
  if (clients.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        Create a branch and connect a Meta account to view analytics.
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (loading || !report) {
=======
  if (!report) {
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-400">Loading analytics...</div>;
  }

  const metricCards = [
    { label: 'Posts Published', hint: 'Total posts successfully published to connected accounts in this period', value: report.summary.postsPublished },
    { label: 'Total Reach', hint: 'Unique accounts/users who saw the client content at least once', value: report.summary.reach },
    { label: 'Impressions', hint: 'Total number of times posts were displayed on screen (including repeat views)', value: report.summary.impressions },
    { label: 'Engagement', hint: 'Combined interactions (likes, comments, shares, saves, clicks) reported by platform APIs', value: report.summary.engagement },
    { label: 'Likes', hint: 'Total likes/reactions reported by connected platform APIs', value: report.summary.likes },
    { label: 'Comments', hint: 'Total comments reported by connected platform APIs', value: report.summary.comments },
  ];

<<<<<<< HEAD
  const metaBreakdown = report.platformBreakdown.filter(
    (p) => p.platform === 'FACEBOOK' || p.platform === 'INSTAGRAM'
  );

  const platformChartData = metaBreakdown.map((p) => ({
=======
  const platformChartData = report.platformBreakdown.map((p) => ({
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    platform: p.platform,
    Reach: p.reach ?? 0,
    Impressions: p.impressions ?? 0,
    Engagement: p.engagement ?? 0,
  }));

  const dateChartData = report.dateWise.map((d) => ({
    date: d.date,
    Reach: d.reach ?? 0,
    Impressions: d.impressions ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <select
            value={clientId}
<<<<<<< HEAD
            onChange={(e) => setManualClientId(e.target.value)}
=======
            onChange={(e) => setClientId(e.target.value)}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
<<<<<<< HEAD
                {getBranchOptionLabel(c)}
=======
                {c.name} ({c.clientCode})
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-400">
            Period: {report.range.from} → {report.range.to}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <HintAbbr title="Trigger an asynchronous BullMQ analytics sync job to fetch latest official platform metrics">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} /> Sync Now
            </button>
          </HintAbbr>
          <HintAbbr title="Download client analytics breakdown as a spreadsheet-ready CSV file">
            <button
              onClick={() =>
                downloadFile(`/analytics/clients/${clientId}/export/csv`, `analytics-${report.client.clientCode}.csv`).then(
                  () => notify('CSV report downloaded')
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </HintAbbr>
          <HintAbbr title="Generate and download a formatted client-ready PDF analytics report">
            <button
              onClick={() =>
                downloadFile(`/analytics/clients/${clientId}/export/pdf`, `analytics-${report.client.clientCode}.pdf`).then(
                  () => notify('PDF report downloaded')
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Download className="h-3.5 w-3.5" /> Export PDF
            </button>
          </HintAbbr>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {metricCards.map((m) => (
          <HintAbbr key={m.label} title={m.hint} className="block">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{m.label}</div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">
                {m.value === null ? (
                  <HintAbbr title="Not returned by the connected platform API — never assumed to be zero">
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                      Unavailable
                    </span>
                  </HintAbbr>
                ) : (
                  m.value.toLocaleString()
                )}
              </div>
            </div>
          </HintAbbr>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="mb-4 text-sm font-bold text-slate-900">Date-Wise Reach & Impressions</h3>
          <SimpleTrendChart
            data={dateChartData}
            labelKey="date"
            series={[
              { key: 'Impressions', label: 'Impressions', color: '#6366f1' },
              { key: 'Reach', label: 'Reach', color: '#10b981' },
            ]}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="mb-4 text-sm font-bold text-slate-900">Platform Performance Comparison</h3>
          <SimpleGroupedBarChart
            data={platformChartData}
            labelKey="platform"
            series={[
              { key: 'Impressions', label: 'Impressions', color: '#6366f1' },
              { key: 'Reach', label: 'Reach', color: '#0ea5e9' },
              { key: 'Engagement', label: 'Engagement', color: '#10b981' },
            ]}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h3 className="mb-3 text-sm font-bold text-slate-900">Platform-Wise Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Platform</th>
                <th className="pb-3 pr-4">Posts</th>
                <th className="pb-3 pr-4">Reach</th>
                <th className="pb-3 pr-4">Impressions</th>
                <th className="pb-3 pr-4">Likes</th>
                <th className="pb-3 pr-4">Comments</th>
                <th className="pb-3 pr-4">Engagement</th>
                <th className="pb-3">Unavailable from Official API</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
<<<<<<< HEAD
              {metaBreakdown.map((p) => (
=======
              {report.platformBreakdown.map((p) => (
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                <tr key={p.platform}>
                  <td className="py-3 pr-4"><PlatformBadge platform={p.platform} size="xs" /></td>
                  <td className="py-3 pr-4 font-semibold">{p.postsPublished ?? 'Unavailable'}</td>
                  <td className="py-3 pr-4">{p.reach?.toLocaleString() ?? 'Unavailable'}</td>
                  <td className="py-3 pr-4">{p.impressions?.toLocaleString() ?? 'Unavailable'}</td>
                  <td className="py-3 pr-4">{p.likes?.toLocaleString() ?? 'Unavailable'}</td>
                  <td className="py-3 pr-4">{p.comments?.toLocaleString() ?? 'Unavailable'}</td>
                  <td className="py-3 pr-4 font-bold text-slate-900">{p.engagement?.toLocaleString() ?? 'Unavailable'}</td>
                  <td className="py-3 text-amber-700">{p.unavailableMetrics.length ? p.unavailableMetrics.join(', ') : 'None'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {report.unavailableNotes.length > 0 && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{report.unavailableNotes[0]}</span>
          </div>
        )}
      </div>
    </div>
  );
}
