import { useEffect, useState } from 'react';
import { RefreshCw, Unlink, ExternalLink, ShieldAlert, Link2, Info } from 'lucide-react';
import type { ClientItem, PlatformSpec, PlatformType, SocialAccountItem } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PlatformBadge } from '../components/PlatformBadge';
import { StatusBadge } from '../components/StatusBadge';
import { HintAbbr } from '../components/HintAbbr';
import { getBranchOptionLabel } from '../utils/branchLocation';

export function SocialAccountsPage({
  clients,
  selectedClientId,
}: {
  clients: ClientItem[];
  selectedClientId: string;
}) {
  const { can } = useAuth();
  const { notify } = useToast();
  const [accounts, setAccounts] = useState<SocialAccountItem[]>([]);
  const [platforms, setPlatforms] = useState<PlatformSpec[]>([]);
  const [connectClientId, setConnectClientId] = useState(selectedClientId || clients[0]?.id || '');

  async function load() {
    const qs = selectedClientId ? `?clientId=${encodeURIComponent(selectedClientId)}` : '';
    const [accRes, platRes] = await Promise.all([
      apiRequest<SocialAccountItem[]>(`/social-accounts${qs}`),
      apiRequest<PlatformSpec[]>('/social-accounts/platforms'),
    ]);
    setAccounts(accRes.data);
    setPlatforms(platRes.data);
  }

  useEffect(() => {
    load();
    if (selectedClientId) setConnectClientId(selectedClientId);
  }, [selectedClientId]);

  async function handleConnectOAuth(platform: PlatformType) {
    const targetClient = connectClientId || clients[0]?.id;
    if (!targetClient) {
      notify('Select a branch before connecting a social account', 'error');
      return;
    }
    try {
      const res = await apiRequest<{ authorizationUrl: string }>(
        `/social-accounts/oauth/${platform.toLowerCase()}/init`,
        {
          method: 'POST',
          body: JSON.stringify({
            clientId: targetClient,
            redirectUrl: window.location.origin,
          }),
        }
      );
      window.open(res.data.authorizationUrl, '_blank', 'noopener,noreferrer');
      notify(`Opened official ${platform} OAuth dialog`, 'info');
    } catch (err: any) {
      notify(err.message, 'error');
    }
  }

  async function handleRefreshToken(accountId: string) {
    try {
      await apiRequest(`/social-accounts/${accountId}/refresh-token`, { method: 'POST' });
      notify('OAuth access token refreshed');
      await load();
    } catch (err: any) {
      notify(err.message, 'error');
    }
  }

  async function handleDisconnect(accountId: string) {
    try {
      await apiRequest(`/social-accounts/${accountId}/disconnect`, { method: 'POST' });
      notify('Social account disconnected');
      await load();
    } catch (err: any) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-6">
      {/* Official OAuth Connect Strip */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Connect Official Social Platforms</h2>
            <p className="text-xs text-slate-500">
              Uses official Meta Graph & LinkedIn OAuth 2.0 flows. Passwords are never requested or stored.
            </p>
          </div>
          <select
            value={connectClientId}
            onChange={(e) => setConnectClientId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                Connect to branch: {getBranchOptionLabel(c)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {platforms.map((p) => (
            <div
              key={p.code}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <PlatformBadge platform={p.code} />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      p.configured
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {p.configured ? `OAuth Ready (${p.apiVersion})` : 'Env Keys Needed'}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{p.eligibilityNotes}</p>
                <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-white p-2 text-[11px] text-slate-500 border border-slate-100">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                  <span>Max caption: {p.maxCaptionLength.toLocaleString()} chars • Text-only: {p.allowsTextOnly ? 'Yes' : 'Media required'}</span>
                </div>
              </div>

              {can('social_accounts:manage') && (
                <HintAbbr title={`Start official OAuth 2.0 flow to connect ${p.displayName} without storing any password`} className="block w-full">
                  <button
                    onClick={() => handleConnectOAuth(p.code)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
                  >
                    <Link2 className="h-3.5 w-3.5" /> Connect {p.displayName}
                  </button>
                </HintAbbr>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Connected Accounts Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Connected Branch Accounts ({accounts.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Account</th>
                <th className="pb-3 pr-4">Branch</th>
                <th className="pb-3 pr-4">Platform</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Token Expiry</th>
                <th className="pb-3 pr-4">Health / Error</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pr-4">
                    <div className="font-bold text-slate-900">{acc.accountName}</div>
                    <div className="text-[11px] text-slate-400">
                      {acc.username ? `@${acc.username}` : acc.externalAccountId} • {acc.accountType}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 font-medium text-slate-700">{acc.client?.name}</td>
                  <td className="py-3.5 pr-4">
                    <PlatformBadge platform={acc.platformType} size="xs" />
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={acc.connectionStatus} />
                  </td>
                  <td className="py-3.5 pr-4 text-slate-600">
                    {acc.tokenExpiresAt
                      ? new Date(acc.tokenExpiresAt).toLocaleDateString()
                      : 'Long-lived Page Token'}
                  </td>
                  <td className="max-w-xs py-3.5 pr-4">
                    {acc.lastError ? (
                      <span className="inline-flex items-start gap-1 text-rose-600">
                        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{acc.lastError}</span>
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-medium">Token encrypted & valid</span>
                    )}
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {acc.profileUrl && (
                        <a
                          href={acc.profileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
                          title="Open social profile"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {can('social_accounts:manage') && acc.platformType === 'LINKEDIN' && (
                        <button
                          onClick={() => handleRefreshToken(acc.id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                          title="Refresh LinkedIn token"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {can('social_accounts:manage') && acc.connectionStatus !== 'DISCONNECTED' && (
                        <button
                          onClick={() => handleDisconnect(acc.id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Disconnect account"
                        >
                          <Unlink className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
