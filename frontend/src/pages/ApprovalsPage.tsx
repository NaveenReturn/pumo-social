<<<<<<< HEAD
import { useCallback, useEffect, useState } from 'react';
=======
import { useEffect, useState } from 'react';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { CheckCircle2, XCircle, MessageSquare } from 'lucide-react';
import type { ApprovalItem } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { HintAbbr } from '../components/HintAbbr';

export function ApprovalsPage({
  selectedClientId,
  onApprovalsChanged,
}: {
  selectedClientId: string;
  onApprovalsChanged: () => void;
}) {
  const { can } = useAuth();
  const { notify } = useToast();
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'HISTORY'>('ALL');
  const [rejectTarget, setRejectTarget] = useState<ApprovalItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

<<<<<<< HEAD
  const load = useCallback(async () => {
    const qs = selectedClientId ? `?clientId=${encodeURIComponent(selectedClientId)}&limit=50` : '?limit=50';
    const res = await apiRequest<ApprovalItem[]>(`/approvals${qs}`);
    setApprovals(res.data);
  }, [selectedClientId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);
=======
  async function load() {
    const qs = selectedClientId ? `?clientId=${encodeURIComponent(selectedClientId)}&limit=50` : '?limit=50';
    const res = await apiRequest<ApprovalItem[]>(`/approvals${qs}`);
    setApprovals(res.data);
  }

  useEffect(() => {
    load();
  }, [selectedClientId]);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  async function handleApprove(item: ApprovalItem) {
    try {
      await apiRequest(`/approvals/${item.id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ comments: 'Approved and ready for scheduling.' }),
      });
      notify('Post approved!');
      await load();
      onApprovalsChanged();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to approve post', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleReject() {
    if (!rejectTarget || rejectReason.trim().length < 3) {
      notify('Please enter feedback explaining requested changes', 'error');
      return;
    }
    try {
      await apiRequest(`/approvals/${rejectTarget.id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ comments: rejectReason.trim() }),
      });
      notify('Post rejected and returned for revision');
      setRejectTarget(null);
      setRejectReason('');
      await load();
      onApprovalsChanged();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to reject post', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  const visible = approvals.filter((a) => {
    if (filter === 'PENDING') return a.decision === 'PENDING';
    if (filter === 'HISTORY') return a.decision !== 'PENDING';
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {(['ALL', 'PENDING', 'HISTORY'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              filter === tab
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab === 'ALL'
              ? `All (${approvals.length})`
              : tab === 'PENDING'
                ? `Pending Review (${approvals.filter((a) => a.decision === 'PENDING').length})`
                : 'History'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {visible.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-400">
            No approval items match this filter.
          </div>
        ) : (
          visible.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {item.stage} STAGE
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                      {item.post?.title || 'Post Submission'}
                    </h3>
                    <div className="text-xs text-slate-500">
                      {item.client?.name} • Requested by {item.requestedBy?.firstName}{' '}
                      {item.requestedBy?.lastName}
                    </div>
                  </div>
                  <StatusBadge status={item.decision} />
                </div>

                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                  {item.post?.baseCaption}
                </p>

                {item.comments && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-100 bg-white p-2.5 text-xs text-slate-600">
                    <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                    <div>
                      <span className="font-semibold text-slate-800">
                        {item.reviewer ? `${item.reviewer.firstName}: ` : 'Reviewer: '}
                      </span>
                      {item.comments}
                    </div>
                  </div>
                )}
              </div>

              {item.decision === 'PENDING' && can('approvals:review') && (
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <HintAbbr title="Reject this post with revision comments so the creator can edit and resubmit">
                    <button
                      onClick={() => setRejectTarget(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </HintAbbr>
                  <HintAbbr title="Approve this post so it can be scheduled and published automatically">
                    <button
                      onClick={() => handleApprove(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve Post
                    </button>
                  </HintAbbr>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Post & Request Changes"
        subtitle={rejectTarget?.post?.title || ''}
      >
        <div className="space-y-4">
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            rows={4}
            placeholder="Share clear revision notes for the content creator..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setRejectTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={handleReject}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Confirm Rejection
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
