import { HintAbbr } from './HintAbbr';

const STATUS_EXPLANATIONS: Record<string, string> = {
  PUBLISHED: 'Post was successfully published to the social platform API.',
  CONNECTED: 'Social account OAuth token is valid and ready for automated publishing.',
<<<<<<< HEAD
  APPROVED: 'Content has been approved by the manager or branch and is ready to schedule.',
  SUCCEEDED: 'Background publishing attempt succeeded.',
  COMPLETED: 'Scheduled BullMQ job finished executing.',
  ACTIVE: 'Account or branch workspace is currently active.',
=======
  APPROVED: 'Content has been approved by the manager or client and is ready to schedule.',
  SUCCEEDED: 'Background publishing attempt succeeded.',
  COMPLETED: 'Scheduled BullMQ job finished executing.',
  ACTIVE: 'Account or client workspace is currently active.',
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  SCHEDULED: 'Post is saved in MySQL and queued in Redis/BullMQ for automatic publishing.',
  ENQUEUED: 'Background job is queued in Redis/BullMQ waiting for its scheduled time.',
  PROCESSING: 'Background worker is currently sending this post to the social platform API.',
  PARTIALLY_PUBLISHED: 'Published to some selected accounts, while one or more failed.',
<<<<<<< HEAD
  PENDING_APPROVAL: 'Waiting for manager or branch review before scheduling or publishing.',
=======
  PENDING_APPROVAL: 'Waiting for manager or client review before scheduling or publishing.',
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  PENDING: 'Action or approval request is waiting for review.',
  EXPIRED: 'OAuth access token expired — reconnect the social account to resume publishing.',
  RETRYING: 'Transient or rate-limit error occurred; worker will retry with exponential backoff.',
  UNAVAILABLE: 'Metric is not returned by the official platform API (never faked as zero).',
  FAILED: 'Publishing failed after retries or due to a token/permission error.',
  REJECTED: 'Reviewer requested edits; post returned to editable draft state.',
  DISCONNECTED: 'Social account was manually disconnected and its stored token cleared.',
  TOKEN_EXPIRED: 'Platform rejected the request because the OAuth token expired or was revoked.',
  ERROR: 'Connection or API error detected.',
  PERMISSION_ERROR: 'Connected account lacks required API publishing permissions or page role.',
<<<<<<< HEAD
  INACTIVE: 'Account or branch workspace has been deactivated.',
=======
  INACTIVE: 'Account or client workspace has been deactivated.',
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  DRAFT: 'Saved draft — not yet submitted for approval or scheduled.',
  CANCELLED: 'Scheduled publishing job was cancelled before execution.',
};

export function StatusBadge({ status }: { status: string }) {
  const s = (status || '').toUpperCase();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';

  if (['PUBLISHED', 'CONNECTED', 'APPROVED', 'SUCCEEDED', 'COMPLETED', 'ACTIVE'].includes(s)) {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (['SCHEDULED', 'ENQUEUED', 'PROCESSING', 'PARTIALLY_PUBLISHED'].includes(s)) {
    cls = 'bg-indigo-50 text-indigo-700 border-indigo-200';
  } else if (['PENDING_APPROVAL', 'PENDING', 'EXPIRED', 'RETRYING', 'UNAVAILABLE'].includes(s)) {
    cls = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (['FAILED', 'REJECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'ERROR', 'PERMISSION_ERROR', 'INACTIVE'].includes(s)) {
    cls = 'bg-rose-50 text-rose-700 border-rose-200';
  }

  const description = STATUS_EXPLANATIONS[s] || `Current status: ${s.replace(/_/g, ' ')}`;

  return (
    <HintAbbr title={description}>
      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${cls}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        {s.replace(/_/g, ' ')}
      </span>
    </HintAbbr>
  );
}
