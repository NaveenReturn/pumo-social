import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Share2,
  PenSquare,
  FileText,
  FolderKanban,
  CalendarDays,
  CheckSquare,
  BarChart3,
  Shield,
  Bell,
<<<<<<< HEAD
  MessageSquareText,
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  LogOut,
  Menu,
  X,
  Plus,
  Building2,
  CheckCheck,
} from 'lucide-react';
import type { ClientItem, NavPage, NotificationItem } from '../types';
<<<<<<< HEAD
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import { HintAbbr } from '../components/HintAbbr';
import { getBranchLocation, getBranchOptionLabel } from '../utils/branchLocation';
=======
import { DEMO_ACCOUNTS, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import { HintAbbr } from '../components/HintAbbr';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

interface AppLayoutProps {
  page: NavPage;
  onNavigate: (page: NavPage) => void;
  clients: ClientItem[];
<<<<<<< HEAD
  clientsLoading: boolean;
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  selectedClientId: string;
  onSelectClient: (clientId: string) => void;
  pendingApprovalsCount: number;
  children: React.ReactNode;
}

const PAGE_TITLES: Record<NavPage, { title: string; subtitle: string }> = {
<<<<<<< HEAD
  dashboard: { title: 'Agency Command Center', subtitle: 'Overview of branches, accounts, and automated publishing pipelines' },
  inbox: { title: 'Unified Inbox', subtitle: 'Manage Facebook and Instagram messages, comments, and post replies across branches' },
  clients: { title: 'Branch Management', subtitle: 'Manage branch workspaces, approvals, and team access' },
  accounts: { title: 'Social Media Accounts', subtitle: 'Meta Graph API connections for Facebook Pages & Instagram Professional accounts' },
  composer: { title: 'Post Composer', subtitle: 'Craft multi-platform posts with live previews, validation & AI' },
  posts: { title: 'Posts & Queue', subtitle: 'Track drafts, scheduled jobs, published results, and retries' },
  media: { title: 'Media Library', subtitle: 'Organize reusable campaign images & videos across branch folders' },
  calendar: { title: 'Content Calendar', subtitle: 'Monthly, weekly, and daily publishing schedule' },
  approvals: { title: 'Approval Workflow', subtitle: 'Internal manager and branch sign-off queue with audit trail' },
  analytics: { title: 'Analytics & Reports', subtitle: 'Branch-wise performance insights with CSV & PDF exports' },
=======
  dashboard: { title: 'Agency Command Center', subtitle: 'Overview of clients, accounts, and automated publishing pipelines' },
  clients: { title: 'Client Management', subtitle: 'Manage agency client workspaces, approvals, and team access' },
  accounts: { title: 'Social Media Accounts', subtitle: 'Official OAuth connections for Facebook Pages, Instagram & LinkedIn' },
  composer: { title: 'Post Composer', subtitle: 'Craft multi-platform posts with live previews, validation & AI' },
  posts: { title: 'Posts & Queue', subtitle: 'Track drafts, scheduled jobs, published results, and retries' },
  media: { title: 'Media Library', subtitle: 'Organize reusable campaign images & videos across client folders' },
  calendar: { title: 'Content Calendar', subtitle: 'Monthly, weekly, and daily publishing schedule' },
  approvals: { title: 'Approval Workflow', subtitle: 'Internal manager and client sign-off queue with audit trail' },
  analytics: { title: 'Analytics & Reports', subtitle: 'Client-wise performance insights with CSV & PDF exports' },
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  admin: { title: 'Admin Panel', subtitle: 'Users, RBAC permissions, BullMQ queues, integrations & audit logs' },
};

export function AppLayout({
  page,
  onNavigate,
  clients,
<<<<<<< HEAD
  clientsLoading,
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  selectedClientId,
  onSelectClient,
  pendingApprovalsCount,
  children,
}: AppLayoutProps) {
<<<<<<< HEAD
  const { user, health, logout, can } = useAuth();
=======
  const { user, health, login, logout, can } = useAuth();
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const { notify } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
<<<<<<< HEAD
  const [countryFilter, setCountryFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<NotificationItem[]>('/notifications?limit=12');
        if (!active) return;
        setNotifications(res.data || []);
        setUnreadCount(res.meta?.unreadCount || 0);
      } catch {
        // silent
      }
    })();
    return () => {
      active = false;
    };
=======

  async function loadNotifications() {
    try {
      const res = await apiRequest<NotificationItem[]>('/notifications?limit=12');
      setNotifications(res.data || []);
      setUnreadCount(res.meta?.unreadCount || 0);
    } catch {
      // silent
    }
  }

  useEffect(() => {
    loadNotifications();
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  }, [user?.id, page]);

  async function markAllRead() {
    await apiRequest('/notifications/read-all', { method: 'POST' });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    notify('All notifications marked as read');
  }

  const navItems: Array<{
    key: NavPage;
    label: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    hidden?: boolean;
  }> = [
<<<<<<< HEAD
    { key: 'dashboard', label: 'Dashboard', hint: 'Overview of branches, connected accounts, post counts, charts, and recent activity', icon: LayoutDashboard },
    { key: 'inbox', label: 'Inbox', hint: 'Review and reply to Facebook Messenger, Instagram direct messages, comments, and post replies across branches', icon: MessageSquareText },
=======
    { key: 'dashboard', label: 'Dashboard', hint: 'Overview of clients, connected accounts, post counts, charts, and recent activity', icon: LayoutDashboard },
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    { key: 'composer', label: 'Create Post', hint: 'Compose multi-platform posts with live preview, media library, and AI assistant', icon: PenSquare, hidden: !can('posts:create') },
    { key: 'calendar', label: 'Content Calendar', hint: 'View, filter, reschedule, and cancel posts across monthly, weekly, and daily calendars', icon: CalendarDays },
    { key: 'posts', label: 'Posts & Queue', hint: 'Manage drafts, scheduled posts, publishing logs, and retry failed destinations', icon: FileText },
    { key: 'approvals', label: 'Approvals', hint: 'Review, approve, or reject posts submitted by content creators before scheduling', icon: CheckSquare, badge: pendingApprovalsCount },
    { key: 'media', label: 'Media Library', hint: 'Upload, organize in folders, preview, rename, and reuse images and videos', icon: FolderKanban },
<<<<<<< HEAD
    { key: 'clients', label: 'Branches', hint: 'Manage branch workspaces and team member assignments', icon: Users },
    { key: 'accounts', label: 'Social Accounts', hint: 'Connect/disconnect Facebook Pages and Instagram Professional accounts via Meta API', icon: Share2 },
    { key: 'analytics', label: 'Analytics & Reports', hint: 'View branch-wise reach, impressions, engagement charts and export CSV/PDF reports', icon: BarChart3 },
=======
    { key: 'clients', label: 'Clients', hint: 'Add, edit, deactivate agency clients and manage team member assignments', icon: Users },
    { key: 'accounts', label: 'Social Accounts', hint: 'Connect/disconnect Facebook Pages, Instagram Professional, and LinkedIn Pages via OAuth', icon: Share2 },
    { key: 'analytics', label: 'Analytics & Reports', hint: 'View client-wise reach, impressions, engagement charts and export CSV/PDF reports', icon: BarChart3 },
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    {
      key: 'admin',
      label: 'Admin Panel',
      hint: 'Manage users, RBAC permissions, BullMQ queues, failed jobs, audit logs, and app settings',
      icon: Shield,
      hidden: !can('jobs:monitor') && !can('users:read'),
    },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 via-violet-500 to-pink-500 text-sm font-black text-white shadow-md">
            AP
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">AutoPost Studio</div>
            <div className="text-[10.5px] font-medium text-slate-400">Agency Automation</div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary CTA */}
      {can('posts:create') && (
        <div className="px-4 pt-4">
          <HintAbbr title="Open the Post Composer to draft, schedule, or publish a new social media post" className="block w-full">
            <button
              onClick={() => {
                onNavigate('composer');
                setMobileOpen(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" /> New Social Post
            </button>
          </HintAbbr>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems
          .filter((item) => !item.hidden)
          .map((item) => {
            const Icon = item.icon;
            const active = page === item.key;
            return (
              <HintAbbr key={item.key} title={item.hint} className="block w-full">
                <button
                  onClick={() => {
                    onNavigate(item.key);
                    setMobileOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                    active
                      ? 'bg-indigo-600/90 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              </HintAbbr>
            );
          })}
      </nav>

<<<<<<< HEAD
      {/* User Info + Sign Out */}
      <div className="border-t border-white/10 px-4 py-3">
        <div className="flex items-center justify-between rounded-xl bg-white/5 px-2.5 py-2">
=======
      {/* Demo Role Switcher */}
      <div className="border-t border-white/10 px-4 py-3">
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <HintAbbr title="Role-Based Access Control — switch between agency roles to test isolated permissions" dotted>
            Switch Demo Role (RBAC)
          </HintAbbr>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {DEMO_ACCOUNTS.map((acc) => {
            const isCurrent = user?.email === acc.email;
            return (
              <HintAbbr
                key={acc.email}
                title={`Switch session to ${acc.label} (${acc.role}) to preview their allowed permissions and client access`}
              >
                <button
                  onClick={() =>
                    login(acc.email, acc.password).then(() =>
                      notify(`Switched role to ${acc.label}`, 'info')
                    )
                  }
                  className={`w-full truncate rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium transition ${
                    isCurrent
                      ? 'border-indigo-400 bg-indigo-500/20 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {acc.label.split(' ')[0]}
                </button>
              </HintAbbr>
            );
          })}
        </div>

        {/* User Info + Sign Out */}
        <div className="mt-3 flex items-center justify-between rounded-xl bg-white/5 px-2.5 py-2">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-white">
              {user?.firstName} {user?.lastName}
            </div>
            <div className="truncate text-[10px] text-slate-400">{user?.role}</div>
          </div>
          <HintAbbr title="Sign out and revoke current JWT refresh token">
            <button
              onClick={logout}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </HintAbbr>
        </div>
      </div>
    </div>
  );

  const meta = PAGE_TITLES[page];
<<<<<<< HEAD
  const branchLocations = clients.flatMap((branch) => {
    const location = getBranchLocation(branch);
    return location ? [{ branch, ...location }] : [];
  });
  const countries = Array.from(
    new Set(
      branchLocations
        .map((item) => item.country)
        .filter((country): country is string => Boolean(country))
    )
  ).sort();
  const cities = Array.from(
    new Set(
      branchLocations
        .filter((item) => !countryFilter || item.country === countryFilter)
        .map((item) => item.city)
        .filter((city): city is string => Boolean(city))
    )
  ).sort();
  const selectableBranches = clients.filter((branch) => {
    if (!countryFilter && !cityFilter) return true;
    const location = getBranchLocation(branch);
    return Boolean(
      location &&
      (!countryFilter || location.country === countryFilter) &&
      (!cityFilter || location.city === cityFilter)
    );
  });
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{SidebarContent}</div>
          <div className="flex-1 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
<<<<<<< HEAD
        <header className="sticky top-0 z-30 flex flex-col gap-2 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm lg:px-7">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
=======
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm lg:px-7">
          <div className="flex items-center gap-3">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 lg:text-lg">{meta.title}</h1>
              <p className="hidden text-xs text-slate-500 sm:block">{meta.subtitle}</p>
            </div>
          </div>

<<<<<<< HEAD
            <div className="flex items-center gap-2.5">
            {/* Live Health Indicator */}
            <HintAbbr
              title={
                health?.mysql && !health.redisEnabled
                  ? 'MySQL database is live. Redis/BullMQ queue is disabled (REDIS_ENABLED=false in backend/.env).'
                  : 'Live connection status of MySQL database (permanent source of truth) and Redis (BullMQ job queue)'
              }
            >
=======
          <div className="flex items-center gap-2.5">
            {/* Global Client Scope Filter */}
            <HintAbbr title="Filter all dashboards, posts, calendar, and analytics by a specific agency client workspace">
              <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 sm:flex">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={selectedClientId}
                  onChange={(e) => onSelectClient(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
                >
                  <option value="">All Clients ({clients.length})</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.clientCode})
                    </option>
                  ))}
                </select>
              </div>
            </HintAbbr>

            {/* Live Health Indicator */}
            <HintAbbr title="Live connection status of MySQL database (permanent source of truth) and Redis (BullMQ job queue)">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              <div
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold md:inline-flex ${
                  health?.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${health?.ok ? 'bg-emerald-500' : 'bg-rose-500'}`}
                />
<<<<<<< HEAD
                {health?.ok
                  ? health.redis
                    ? 'MySQL + Redis Live'
                    : 'API + MySQL Live'
                  : health?.mysql
                    ? 'Redis Offline'
                    : 'Backend Offline'}
=======
                {health?.ok ? 'MySQL + Redis Live' : 'Demo Mode Active'}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              </div>
            </HintAbbr>

            {/* Notifications Popover */}
            <div className="relative">
              <HintAbbr title="View alerts for published posts, failures, approval requests, and expiring OAuth tokens">
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </HintAbbr>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-xs font-bold text-slate-900">
                      Notifications ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-400">
                        You&apos;re all caught up!
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-xs ${n.isRead ? 'bg-white' : 'bg-indigo-50/40'}`}
                        >
                          <div className="font-semibold text-slate-800">{n.title}</div>
                          <div className="mt-0.5 text-slate-500">{n.message}</div>
                          <div className="mt-1 text-[10px] text-slate-400">
                            {new Date(n.createdAt).toLocaleString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
<<<<<<< HEAD
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-2">
            {!clientsLoading && branchLocations.length > 0 && (
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div
                  role="group"
                  aria-label="Filter branches by country"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <span className="mr-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Country
                  </span>
                  <button
                    type="button"
                    aria-pressed={!countryFilter}
                    onClick={() => {
                      setCountryFilter('');
                      setCityFilter('');
                      onSelectClient('');
                    }}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                      !countryFilter
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    All countries
                  </button>
                  {countries.map((country) => (
                    <button
                      key={country}
                      type="button"
                      aria-pressed={countryFilter === country}
                      onClick={() => {
                        setCountryFilter(country);
                        setCityFilter('');
                        onSelectClient('');
                      }}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                        countryFilter === country
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {country}
                    </button>
                  ))}
                </div>
                <div
                  role="group"
                  aria-label="Filter branches by city"
                  className="flex max-h-16 flex-wrap items-center gap-1.5 overflow-y-auto"
                >
                  <span className="mr-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    City
                  </span>
                  <button
                    type="button"
                    aria-pressed={!cityFilter}
                    onClick={() => {
                      setCityFilter('');
                      onSelectClient('');
                    }}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                      !cityFilter
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    All cities
                  </button>
                  {cities.map((city) => (
                    <button
                      key={city}
                      type="button"
                      aria-pressed={cityFilter === city}
                      onClick={() => {
                        setCityFilter(city);
                        onSelectClient('');
                      }}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                        cityFilter === city
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <HintAbbr title="Choose country and city to narrow this list, then select a branch to filter the workspace">
              {clientsLoading ? (
                <div
                  role="status"
                  aria-label="Loading branch selector"
                  className="flex h-9 w-48 animate-pulse items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3"
                >
                  <span className="h-3.5 w-3.5 rounded bg-slate-200" />
                  <span className="h-3 w-32 rounded bg-slate-200" />
                </div>
              ) : (
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                  <Building2 className="h-3.5 w-3.5 text-slate-400" />
                  <select
                    value={selectedClientId}
                    onChange={(e) => onSelectClient(e.target.value)}
                    className="max-w-64 bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
                  >
                    <option value="">All Branches ({selectableBranches.length})</option>
                    {selectableBranches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {getBranchOptionLabel(branch)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </HintAbbr>
          </div>
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
        </header>

        {/* Page Container */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 lg:p-7">{children}</main>
      </div>
    </div>
  );
}
