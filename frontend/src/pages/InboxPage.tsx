import { useState } from 'react';
import { ChevronDown, MessageSquareText, Info } from 'lucide-react';
import type { ClientItem } from '../types';
import { getBranchOptionLabel } from '../utils/branchLocation';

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
  const [filter, setFilter] = useState<'All' | 'Messenger' | 'Instagram DM' | 'Comment'>('All');
  const branchFilter = selectedClientId;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">Unified Inbox</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
              0 unread
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Facebook Page messages, comments, and Instagram DMs from your connected Meta accounts.
          </p>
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

      <div className="flex gap-1.5">
        {(['All', 'Messenger', 'Instagram DM', 'Comment'] as const).map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
              filter === item
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {item === 'Comment' ? 'Comments' : item}
          </button>
        ))}
      </div>

      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-2xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <MessageSquareText className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-bold text-slate-900">No live Meta conversations yet</h3>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
          Sample/dummy conversations have been removed. The backend currently supports Meta Page
          account sync, publishing, and analytics — live Messenger/Instagram DM webhooks are not
          wired into the API yet.
        </p>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-600">
          <Info className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
          Connect your Facebook Page & Instagram account in Social Accounts to start publishing.
        </div>
      </div>
    </div>
  );
}
