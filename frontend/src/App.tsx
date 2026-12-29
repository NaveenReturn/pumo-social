import React, { useEffect, useState, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './layouts/AppLayout';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
<<<<<<< HEAD
import { InboxPage } from './pages/InboxPage';
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { ClientsPage } from './pages/ClientsPage';
import { SocialAccountsPage } from './pages/SocialAccountsPage';
import { ComposerPage } from './pages/ComposerPage';
import { PostsPage } from './pages/PostsPage';
import { MediaLibraryPage } from './pages/MediaLibraryPage';
import { CalendarPage } from './pages/CalendarPage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AdminPage } from './pages/AdminPage';
import type { ClientItem, NavPage } from './types';
import { apiRequest } from './services/api';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected UI error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-lg">
            <h2 className="text-base font-bold text-rose-700">UI Recovery Mode</h2>
            <p className="mt-2 text-xs text-slate-600">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState<NavPage>('dashboard');
  const [clients, setClients] = useState<ClientItem[]>([]);
<<<<<<< HEAD
  const [clientsLoading, setClientsLoading] = useState(true);
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const [selectedClientId, setSelectedClientId] = useState('');
  const [pendingApprovals, setPendingApprovals] = useState(0);

  const loadGlobalData = useCallback(async () => {
    if (!user) return;
<<<<<<< HEAD
    setClientsLoading(true);
    try {
      const [cRes, aRes] = await Promise.all([
        apiRequest<ClientItem[]>('/clients?limit=100'),
        apiRequest<unknown[]>('/approvals?decision=PENDING&limit=1'),
=======
    try {
      const [cRes, aRes] = await Promise.all([
        apiRequest<ClientItem[]>('/clients?limit=100'),
        apiRequest<any[]>('/approvals?decision=PENDING&limit=1'),
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      ]);
      setClients(cRes.data || []);
      setPendingApprovals(aRes.meta?.total || 0);
    } catch {
      // ignore if restricted
<<<<<<< HEAD
    } finally {
      setClientsLoading(false);
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }, [user]);

  useEffect(() => {
<<<<<<< HEAD
    const timer = window.setTimeout(() => {
      void loadGlobalData();
    }, 0);
    return () => window.clearTimeout(timer);
=======
    loadGlobalData();
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  }, [loadGlobalData]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <div className="text-sm font-semibold text-slate-600">
            Loading AutoPost Agency Workspace...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <AppLayout
      page={page}
      onNavigate={setPage}
      clients={clients}
<<<<<<< HEAD
      clientsLoading={clientsLoading}
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      selectedClientId={selectedClientId}
      onSelectClient={setSelectedClientId}
      pendingApprovalsCount={pendingApprovals}
    >
      {page === 'dashboard' && (
        <DashboardPage selectedClientId={selectedClientId} onNavigate={setPage} />
      )}
<<<<<<< HEAD
      {page === 'inbox' && (
        <InboxPage
          clients={clients}
          clientsLoading={clientsLoading}
          selectedClientId={selectedClientId}
          onSelectBranch={setSelectedClientId}
        />
      )}
      {page === 'clients' && (
        <ClientsPage clients={clients} clientsLoading={clientsLoading} onRefresh={loadGlobalData} />
      )}
=======
      {page === 'clients' && <ClientsPage clients={clients} onRefresh={loadGlobalData} />}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      {page === 'accounts' && (
        <SocialAccountsPage clients={clients} selectedClientId={selectedClientId} />
      )}
      {page === 'composer' && (
        <ComposerPage clients={clients} selectedClientId={selectedClientId} onNavigate={setPage} />
      )}
      {page === 'posts' && (
        <PostsPage selectedClientId={selectedClientId} onNavigate={setPage} />
      )}
      {page === 'media' && (
        <MediaLibraryPage clients={clients} selectedClientId={selectedClientId} />
      )}
      {page === 'calendar' && <CalendarPage selectedClientId={selectedClientId} />}
      {page === 'approvals' && (
        <ApprovalsPage selectedClientId={selectedClientId} onApprovalsChanged={loadGlobalData} />
      )}
      {page === 'analytics' && (
        <AnalyticsPage clients={clients} selectedClientId={selectedClientId} />
      )}
      {page === 'admin' && <AdminPage />}
    </AppLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
