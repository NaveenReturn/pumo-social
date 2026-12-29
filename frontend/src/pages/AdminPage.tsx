<<<<<<< HEAD
import React, { useCallback, useEffect, useState } from 'react';
=======
import React, { useEffect, useState } from 'react';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { RefreshCw, UserPlus, RotateCcw, Server, Shield, FileClock } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { PlatformBadge } from '../components/PlatformBadge';
import { Modal } from '../components/Modal';
import { HintAbbr } from '../components/HintAbbr';

<<<<<<< HEAD
interface AdminQueueStat {
  name: string;
  counts: { waiting: number; delayed: number; active: number; failed: number };
}

interface AdminJobRow {
  id: string;
  postId: string;
  scheduledFor: string;
  attempts: number;
  maxAttempts: number;
  status: string;
  lastError?: string | null;
  client?: { name: string };
  post?: { title?: string | null };
  postDestination?: { platformType: 'FACEBOOK' | 'INSTAGRAM' | 'LINKEDIN' };
}

interface AdminUserRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  timezone: string;
  isActive: boolean;
  role?: { name: string };
}

interface AdminAuditLogRow {
  id: string;
  createdAt: string;
  action: string;
  resourceType: string;
  user?: { firstName: string; lastName: string } | null;
  client?: { name: string } | null;
}

interface AdminSettingRow {
  id: string;
  key: string;
  description?: string | null;
  value: unknown;
}

type AdminSubTab = 'jobs' | 'users' | 'audit' | 'settings';

export function AdminPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const [subTab, setSubTab] = useState<AdminSubTab>('jobs');

  const [queues, setQueues] = useState<AdminQueueStat[]>([]);
  const [jobs, setJobs] = useState<AdminJobRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>([]);
  const [settings, setSettings] = useState<AdminSettingRow[]>([]);
=======
export function AdminPage() {
  const { can } = useAuth();
  const { notify } = useToast();
  const [subTab, setSubTab] = useState<'jobs' | 'users' | 'audit' | 'settings'>('jobs');

  const [queues, setQueues] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    roleCode: 'CONTENT_CREATOR',
  });

<<<<<<< HEAD
  const loadTab = useCallback(async () => {
    try {
      if (subTab === 'jobs' && can('jobs:monitor')) {
        const res = await apiRequest<AdminJobRow[]>('/admin/jobs?limit=30');
        setJobs(res.data);
        setQueues((res.meta?.queues as AdminQueueStat[]) || []);
      } else if (subTab === 'users' && can('users:read')) {
        const res = await apiRequest<AdminUserRow[]>('/admin/users?limit=50');
        setUsers(res.data);
      } else if (subTab === 'audit' && can('audit:read')) {
        const res = await apiRequest<AdminAuditLogRow[]>('/admin/audit-logs?limit=40');
        setAuditLogs(res.data);
      } else if (subTab === 'settings' && can('settings:manage')) {
        const res = await apiRequest<AdminSettingRow[]>('/admin/settings');
        setSettings(res.data);
      }
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to load admin data', 'error');
    }
  }, [subTab, can, notify]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTab();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadTab]);

  async function handleReconcile() {
    try {
      const res = await apiRequest<{ reEnqueued: number; recoveredStale: number }>(
        '/admin/jobs/reconcile',
        { method: 'POST' }
      );
=======
  async function loadTab() {
    try {
      if (subTab === 'jobs' && can('jobs:monitor')) {
        const res = await apiRequest('/admin/jobs?limit=30');
        setJobs(res.data);
        setQueues(res.meta?.queues || []);
      } else if (subTab === 'users' && can('users:read')) {
        const res = await apiRequest('/admin/users?limit=50');
        setUsers(res.data);
      } else if (subTab === 'audit' && can('audit:read')) {
        const res = await apiRequest('/admin/audit-logs?limit=40');
        setAuditLogs(res.data);
      } else if (subTab === 'settings' && can('settings:manage')) {
        const res = await apiRequest('/admin/settings');
        setSettings(res.data);
      }
    } catch (err: any) {
      notify(err.message, 'error');
    }
  }

  useEffect(() => {
    loadTab();
  }, [subTab]);

  async function handleReconcile() {
    try {
      const res = await apiRequest('/admin/jobs/reconcile', { method: 'POST' });
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      notify(
        `Reconciled: ${res.data.reEnqueued} re-enqueued, ${res.data.recoveredStale} stale recovered`,
        'info'
      );
      await loadTab();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to reconcile jobs', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleRetryJob(jobId: string) {
    try {
      await apiRequest(`/admin/jobs/${jobId}/retry`, { method: 'POST' });
      notify('Job requeued in BullMQ');
      await loadTab();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to retry job', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/admin/users', { method: 'POST', body: JSON.stringify(newUser) });
      setUserModalOpen(false);
      setNewUser({ firstName: '', lastName: '', email: '', password: '', roleCode: 'CONTENT_CREATOR' });
      notify('Team member created');
      await loadTab();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to create user', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  return (
    <div className="space-y-5">
      {/* Admin Sub-Navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'jobs', label: 'BullMQ Queues & Jobs', hint: 'Monitor Redis BullMQ queues, inspect MySQL scheduled jobs, retry failures, and run reconciliation', icon: Server },
          { key: 'users', label: 'Users & Roles', hint: 'Manage agency staff and client portal users along with their RBAC roles', icon: Shield },
          { key: 'audit', label: 'Audit Logs', hint: 'Security and activity log tracking logins, post scheduling, approvals, and token changes', icon: FileClock },
          { key: 'settings', label: 'Settings', hint: 'Configure global publishing retries, notification lead times, and token warning thresholds', icon: RefreshCw },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <HintAbbr key={item.key} title={item.hint}>
              <button
<<<<<<< HEAD
                onClick={() => setSubTab(item.key as AdminSubTab)}
=======
                onClick={() => setSubTab(item.key as any)}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  subTab === item.key
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {item.label}
              </button>
            </HintAbbr>
          );
        })}
      </div>

      {/* JOBS & QUEUES */}
      {subTab === 'jobs' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {queues.map((q) => (
              <div key={q.name} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Queue: {q.name}
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                  {[
                    ['Waiting', q.counts.waiting],
                    ['Delayed', q.counts.delayed],
                    ['Active', q.counts.active],
                    ['Failed', q.counts.failed],
                  ].map(([lbl, val]) => (
                    <div key={String(lbl)} className="rounded-xl bg-slate-50 p-2">
                      <div className="text-lg font-extrabold text-slate-900">{val}</div>
                      <div className="text-[10px] text-slate-500">{lbl}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                MySQL Scheduled Jobs (Permanent Source of Truth)
              </h3>
              <HintAbbr title="Scan MySQL scheduled_jobs and re-enqueue any missing delayed jobs into Redis BullMQ after a restart">
                <button
                  onClick={handleReconcile}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Reconcile MySQL → Redis
                </button>
              </HintAbbr>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
<<<<<<< HEAD
                    <th className="pb-3 pr-4">Branch</th>
=======
                    <th className="pb-3 pr-4">Client</th>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                    <th className="pb-3 pr-4">Post & Platform</th>
                    <th className="pb-3 pr-4">Scheduled For</th>
                    <th className="pb-3 pr-4">Attempts</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Last Error</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.map((j) => (
                    <tr key={j.id}>
                      <td className="py-3 pr-4 font-medium">{j.client?.name}</td>
                      <td className="py-3 pr-4">
                        <div className="font-bold text-slate-900">{j.post?.title || j.postId}</div>
                        {j.postDestination && (
                          <div className="mt-1">
                            <PlatformBadge platform={j.postDestination.platformType} size="xs" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        {new Date(j.scheduledFor).toLocaleString()}
                      </td>
                      <td className="py-3 pr-4">
                        {j.attempts} / {j.maxAttempts}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={j.status} />
                      </td>
                      <td className="max-w-xs py-3 pr-4 text-rose-600">{j.lastError || '—'}</td>
                      <td className="py-3 text-right">
                        {j.status === 'FAILED' && (
                          <button
                            onClick={() => handleRetryJob(j.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            <RotateCcw className="h-3 w-3" /> Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* USERS */}
      {subTab === 'users' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Agency & Client Users ({users.length})</h3>
            {can('users:manage') && (
              <button
                onClick={() => setUserModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <UserPlus className="h-3.5 w-3.5" /> Add User
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4">Name</th>
                  <th className="pb-3 pr-4">Email</th>
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Timezone</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-bold text-slate-900">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {u.role?.name}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-500">{u.timezone}</td>
                    <td className="py-3">
                      <StatusBadge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AUDIT LOGS */}
      {subTab === 'audit' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="mb-4 text-sm font-bold text-slate-900">Security & Operational Audit Logs</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4">Timestamp</th>
                  <th className="pb-3 pr-4">Actor</th>
                  <th className="pb-3 pr-4">Action</th>
                  <th className="pb-3 pr-4">Resource</th>
<<<<<<< HEAD
                  <th className="pb-3">Branch</th>
=======
                  <th className="pb-3">Client</th>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 text-slate-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-800">
                      {log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System'}
                    </td>
                    <td className="py-2.5 pr-4">
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-indigo-700">
                        {log.action}
                      </code>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">{log.resourceType}</td>
                    <td className="py-2.5 text-slate-500">{log.client?.name || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {subTab === 'settings' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="mb-4 text-sm font-bold text-slate-900">Application Settings</h3>
          <div className="space-y-3">
            {settings.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{s.key}</div>
                  <div className="text-slate-500">{s.description}</div>
                </div>
                <span className="rounded-lg bg-white border border-slate-200 px-3 py-1 font-mono font-bold text-indigo-700">
                  {JSON.stringify(s.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create User Modal */}
      <Modal open={userModalOpen} onClose={() => setUserModalOpen(false)} title="Invite Team Member">
        <form onSubmit={handleCreateUser} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="First name"
              required
              value={newUser.firstName}
              onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              placeholder="Last name"
              required
              value={newUser.lastName}
              onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <input
            type="email"
            placeholder="Email"
            required
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="password"
            placeholder="Temporary Password (min 8 chars)"
            required
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <select
            value={newUser.roleCode}
            onChange={(e) => setNewUser({ ...newUser, roleCode: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="AGENCY_ADMIN">Agency Admin</option>
            <option value="SOCIAL_MEDIA_MANAGER">Social Media Manager</option>
            <option value="CONTENT_CREATOR">Content Creator</option>
            <option value="CLIENT">Client</option>
          </select>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setUserModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">
              Create User
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
