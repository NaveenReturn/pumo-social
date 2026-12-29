import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Image as ImageIcon,
<<<<<<< HEAD
  // Calendar, // [Schedule disabled while Redis is not connected]
=======
  Calendar,
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  Send,
  Save,
  CheckCircle2,
  Hash,
  Smile,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  ThumbsUp,
  X,
  Upload,
} from 'lucide-react';
import type { ClientItem, MediaAsset, NavPage, PlatformType, SocialAccountItem } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { PlatformBadge } from '../components/PlatformBadge';
import { Modal } from '../components/Modal';
import { HintAbbr } from '../components/HintAbbr';
<<<<<<< HEAD
// import { ScheduleDatePicker } from '../components/ScheduleDatePicker'; // [Schedule disabled while Redis is not connected]
import { getBranchOptionLabel } from '../utils/branchLocation';

const META_PLATFORMS: PlatformType[] = ['FACEBOOK', 'INSTAGRAM'];
const QUICK_EMOJIS = ['🚀', '✨', '🔥', '☕', '💪', '🎉', '📣', '💡', '❤️', '👇', '✅', '📈'];
const CHAR_LIMITS: Record<'FACEBOOK' | 'INSTAGRAM', number> = {
  FACEBOOK: 63206,
  INSTAGRAM: 2200,
=======
import { ScheduleDatePicker } from '../components/ScheduleDatePicker';

const QUICK_EMOJIS = ['🚀', '✨', '🔥', '☕', '💪', '🎉', '📣', '💡', '❤️', '👇', '✅', '📈'];
const CHAR_LIMITS: Record<PlatformType, number> = {
  FACEBOOK: 63206,
  INSTAGRAM: 2200,
  LINKEDIN: 3000,
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
};

export function ComposerPage({
  clients,
  selectedClientId,
  onNavigate,
}: {
  clients: ClientItem[];
  selectedClientId: string;
  onNavigate: (page: NavPage) => void;
}) {
  const { notify } = useToast();
<<<<<<< HEAD
  const [manualClientId, setManualClientId] = useState('');
  const clientId = selectedClientId || manualClientId || clients[0]?.id || '';
=======
  const [clientId, setClientId] = useState(selectedClientId || clients[0]?.id || '');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const [accounts, setAccounts] = useState<SocialAccountItem[]>([]);
  const [mediaLibrary, setMediaLibrary] = useState<MediaAsset[]>([]);

  const [title, setTitle] = useState('');
  const [baseCaption, setBaseCaption] = useState('');
<<<<<<< HEAD
  const [hashtags, setHashtags] = useState<string[]>([]);
=======
  const [hashtags, setHashtags] = useState<string[]>(['#AgencyMarketing', '#BrandGrowth']);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const [hashtagInput, setHashtagInput] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<MediaAsset[]>([]);
  const [platformOverrides, setPlatformOverrides] = useState<Partial<Record<PlatformType, string>>>({});
  const [activeCaptionTab, setActiveCaptionTab] = useState<'BASE' | PlatformType>('BASE');
<<<<<<< HEAD
  const [previewPlatform, setPreviewPlatform] = useState<PlatformType>('FACEBOOK');
  // [Schedule disabled while Redis is not connected]
  // const [scheduledAt, setScheduledAt] = useState(() => {
  //   const d = new Date(Date.now() + 24 * 3600 * 1000);
  //   return d.toISOString().slice(0, 16);
  // });
  const [timezone] = useState('Asia/Kolkata');
=======
  const [previewPlatform, setPreviewPlatform] = useState<PlatformType>('INSTAGRAM');
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date(Date.now() + 24 * 3600 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [timezone, setTimezone] = useState('Asia/Kolkata');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const [submitting, setSubmitting] = useState(false);

  // Modals
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiTone, setAiTone] = useState('engaging & professional');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
<<<<<<< HEAD
    if (!clientId) return;
    let active = true;
    Promise.all([
      apiRequest<SocialAccountItem[]>(`/social-accounts?clientId=${clientId}`),
      apiRequest<MediaAsset[]>(`/media?clientId=${clientId}&limit=50`),
    ])
      .then(([accRes, medRes]) => {
        if (!active) return;
        const metaAccounts = (accRes.data || []).filter((a) => META_PLATFORMS.includes(a.platformType));
        setAccounts(metaAccounts);
        setMediaLibrary(medRes.data || []);
        const connected = metaAccounts.filter((a) => a.connectionStatus === 'CONNECTED');
        setSelectedAccountIds(connected.map((a) => a.id));
        if (connected[0]) setPreviewPlatform(connected[0].platformType);
        setSelectedMedia([]);
      })
      .catch((err: unknown) => {
        if (!active) return;
        notify(err instanceof Error ? err.message : 'Failed to load branch Meta accounts', 'error');
      });
    return () => {
      active = false;
    };
  }, [clientId, notify]);
=======
    if (selectedClientId) setClientId(selectedClientId);
  }, [selectedClientId]);

  useEffect(() => {
    if (!clientId) return;
    Promise.all([
      apiRequest<SocialAccountItem[]>(`/social-accounts?clientId=${clientId}`),
      apiRequest<MediaAsset[]>(`/media?clientId=${clientId}&limit=50`),
    ]).then(([accRes, medRes]) => {
      setAccounts(accRes.data);
      setMediaLibrary(medRes.data);
      setSelectedAccountIds(
        accRes.data.filter((a) => a.connectionStatus === 'CONNECTED').slice(0, 2).map((a) => a.id)
      );
      if (medRes.data[0]) setSelectedMedia([medRes.data[0]]);
      else setSelectedMedia([]);
    });
  }, [clientId]);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  const activeClient = clients.find((c) => c.id === clientId);
  const selectedAccounts = accounts.filter((a) => selectedAccountIds.includes(a.id));

  const currentCaptionValue =
    activeCaptionTab === 'BASE' ? baseCaption : platformOverrides[activeCaptionTab] ?? baseCaption;

  function setCurrentCaption(val: string) {
    if (activeCaptionTab === 'BASE') {
      setBaseCaption(val);
    } else {
      setPlatformOverrides((prev) => ({ ...prev, [activeCaptionTab]: val }));
    }
  }

  function addHashtag() {
    const clean = hashtagInput.trim().replace(/^#+/, '');
    if (!clean) return;
    const tag = `#${clean}`;
    if (!hashtags.includes(tag)) setHashtags([...hashtags, tag]);
    setHashtagInput('');
  }

  async function handleDirectUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !clientId) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('clientId', clientId);
    try {
      const res = await apiRequest<MediaAsset>('/media/upload', {
        method: 'POST',
        body: formData,
      });
      setMediaLibrary((prev) => [res.data, ...prev]);
      setSelectedMedia((prev) => [...prev, res.data]);
      notify('Media uploaded & attached to post');
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to upload media', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleSubmitPost(action: 'draft' | 'submit_for_approval' | 'schedule' | 'publish_now') {
<<<<<<< HEAD
    if (!clientId) return notify('Select a branch first', 'error');
=======
    if (!clientId) return notify('Select a client first', 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    if (selectedAccountIds.length === 0) return notify('Select at least one target social account', 'error');

    setSubmitting(true);
    try {
      const destinations = selectedAccounts.map((acc) => ({
        socialAccountId: acc.id,
        customCaption: platformOverrides[acc.platformType] || null,
      }));

      await apiRequest('/posts', {
        method: 'POST',
        body: JSON.stringify({
          clientId,
          title: title || `${activeClient?.name || 'Campaign'} Post`,
          baseCaption,
          hashtags,
          linkUrl: linkUrl || null,
          action,
          timezone,
<<<<<<< HEAD
          // [Schedule disabled while Redis is not connected]
          scheduledAt: null,
=======
          scheduledAt: action === 'schedule' ? new Date(scheduledAt).toISOString() : null,
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
          media: selectedMedia.map((m, i) => ({ mediaAssetId: m.id, sortOrder: i })),
          destinations,
        }),
      });

      notify(
        action === 'draft'
          ? 'Post saved as Draft'
          : action === 'submit_for_approval'
            ? 'Post submitted for approval!'
<<<<<<< HEAD
            : 'Post published directly to Facebook!'
      );
      onNavigate(action === 'submit_for_approval' ? 'approvals' : 'posts');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to create post', 'error');
=======
            : action === 'schedule'
              ? 'Post scheduled in MySQL & queued in BullMQ!'
              : 'Post queued for immediate publishing!'
      );
      onNavigate(action === 'submit_for_approval' ? 'approvals' : 'posts');
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    } finally {
      setSubmitting(false);
    }
  }

  async function runAiGenerate() {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    try {
      const res = await apiRequest<{ content: string }>('/ai/captions', {
        method: 'POST',
        body: JSON.stringify({
          topic: aiTopic,
          platform: previewPlatform,
          tone: aiTone,
          includeHashtags: true,
        }),
      });
      setBaseCaption(res.data.content);
      setAiOpen(false);
      notify('AI caption generated!');
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to generate AI caption', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    } finally {
      setAiLoading(false);
    }
  }

  const previewCaption =
    (platformOverrides[previewPlatform] ?? baseCaption) ||
    'Your live caption preview will appear here as you type...';
  const previewTags = hashtags.join(' ');
  const previewAccount =
    selectedAccounts.find((a) => a.platformType === previewPlatform) || selectedAccounts[0];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* LEFT: Composer Editor */}
      <div className="space-y-5 xl:col-span-7">
        {/* Client & Account Selector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
<<<<<<< HEAD
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Branch Workspace</label>
              <select
                value={clientId}
                onChange={(e) => setManualClientId(e.target.value)}
=======
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Client Workspace</label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium focus:border-indigo-500 focus:outline-none"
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
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Internal Campaign Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q1 Product Teaser"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-700">
              Publish Destinations ({selectedAccountIds.length} selected)
            </label>
<<<<<<< HEAD
            {accounts.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-500">
                <span>No connected Meta (Facebook / Instagram) accounts for this branch yet.</span>
                <button
                  type="button"
                  onClick={() => onNavigate('accounts')}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  Connect Meta Account →
                </button>
              </div>
            ) : (
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            <div className="flex flex-wrap gap-2">
              {accounts.map((acc) => {
                const checked = selectedAccountIds.includes(acc.id);
                const disabled = acc.connectionStatus !== 'CONNECTED';
                return (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedAccountIds((prev) =>
                        checked ? prev.filter((id) => id !== acc.id) : [...prev, acc.id]
                      );
                      setPreviewPlatform(acc.platformType);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      disabled
                        ? 'cursor-not-allowed border-rose-200 bg-rose-50/60 text-rose-400'
                        : checked
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-800 shadow-2xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <PlatformBadge platform={acc.platformType} size="xs" />
                    <span>{acc.accountName}</span>
                    {disabled && <span className="text-[10px]">({acc.connectionStatus})</span>}
                  </button>
                );
              })}
            </div>
<<<<<<< HEAD
            )}
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
          </div>
        </div>

        {/* Caption Editor + Platform Overrides + Emojis + Hashtags */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
<<<<<<< HEAD
              {(['BASE', 'FACEBOOK', 'INSTAGRAM'] as const).map((t) => (
=======
              {(['BASE', 'FACEBOOK', 'INSTAGRAM', 'LINKEDIN'] as const).map((t) => (
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                <HintAbbr
                  key={t}
                  title={
                    t === 'BASE'
                      ? 'Master Caption — default caption shared across all selected platforms'
                      : `Custom caption override specifically for ${t} posts`
                  }
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCaptionTab(t);
                      if (t !== 'BASE') setPreviewPlatform(t);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      activeCaptionTab === t
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t === 'BASE' ? 'Master Caption' : t}
                  </button>
                </HintAbbr>
              ))}
            </div>

            <HintAbbr title="Generate captions, hashtags, or tone rewrites using the server-side AI Content Assistant">
              <button
                type="button"
                onClick={() => setAiOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
              >
                <Sparkles className="h-3.5 w-3.5" /> AI Assistant
              </button>
            </HintAbbr>
          </div>

          <textarea
            value={currentCaptionValue}
            onChange={(e) => setCurrentCaption(e.target.value)}
            rows={5}
            placeholder={
              activeCaptionTab === 'BASE'
                ? 'Write an engaging social media post caption...'
                : `Optional custom caption specifically for ${activeCaptionTab}...`
            }
            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-relaxed focus:border-indigo-500 focus:outline-none"
          />

          {/* Emoji Bar + Character Counter */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-1">
              <Smile className="mr-1 h-4 w-4 text-slate-400" />
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setCurrentCaption(`${currentCaptionValue}${em}`)}
                  className="rounded-lg px-1.5 py-0.5 text-sm hover:bg-slate-100"
                >
                  {em}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold">
<<<<<<< HEAD
              {(['INSTAGRAM', 'FACEBOOK'] as const).map((p) => {
=======
              {(['INSTAGRAM', 'LINKEDIN', 'FACEBOOK'] as PlatformType[]).map((p) => {
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                const len = (platformOverrides[p] ?? baseCaption).length;
                const over = len > CHAR_LIMITS[p];
                return (
                  <span key={p} className={over ? 'text-rose-600' : 'text-slate-400'}>
                    {p.slice(0, 2)}: {len}/{CHAR_LIMITS[p]}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Hashtags & Link */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Hashtags</label>
              <div className="flex gap-1.5">
                <input
                  value={hashtagInput}
                  onChange={(e) => setHashtagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addHashtag())}
                  placeholder="Add hashtag..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addHashtag}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Hash className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => setHashtags(hashtags.filter((h) => h !== tag))}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
<<<<<<< HEAD
                Optional Link URL (Facebook)
=======
                Optional Link URL (Facebook / LinkedIn)
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              </label>
              <input
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://client.com/campaign"
                className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Media Attachments */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800">
              Attached Media ({selectedMedia.length})
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMediaPickerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Pick from Library
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">
                <Upload className="h-3.5 w-3.5" /> Upload New
                <input type="file" accept="image/*,video/mp4,video/quicktime" className="hidden" onChange={handleDirectUpload} />
              </label>
            </div>
          </div>

          {selectedMedia.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
              No media attached. (Note: Instagram requires at least 1 image or video.)
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {selectedMedia.map((m) => (
                <div key={m.id} className="group relative overflow-hidden rounded-xl border border-slate-200">
                  <img src={m.url} alt={m.displayName} className="h-24 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setSelectedMedia(selectedMedia.filter((x) => x.id !== m.id))}
                    className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/75 p-1 text-white opacity-90 hover:bg-rose-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

<<<<<<< HEAD
        {/* Publish Actions (Schedule disabled while Redis is not connected) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          {/* [Schedule disabled while Redis is not connected]
=======
        {/* Scheduling & Publish Actions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
          <ScheduleDatePicker
            value={scheduledAt}
            onChange={setScheduledAt}
            timezone={timezone}
            onTimezoneChange={setTimezone}
            label="Schedule Publishing Date & Time"
          />
<<<<<<< HEAD
          */}

          <div className="flex flex-wrap gap-2.5">
            <HintAbbr title="Save this post as an editable draft without publishing it yet">
=======

          <div className="flex flex-wrap gap-2.5">
            <HintAbbr title="Save this post as an editable draft without queuing it for publishing">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmitPost('draft')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Save className="h-3.5 w-3.5" /> Save Draft
              </button>
            </HintAbbr>
<<<<<<< HEAD
            <HintAbbr title="Send this post to the Approval Workflow for manager or branch review">
=======
            <HintAbbr title="Send this post to the Approval Workflow for manager or client review before scheduling">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmitPost('submit_for_approval')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Submit for Approval
              </button>
            </HintAbbr>
<<<<<<< HEAD
            {/* [Schedule button disabled while Redis is not connected]
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            <HintAbbr title="Save post in MySQL and enqueue delayed BullMQ jobs in Redis for automatic publishing at the selected time">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmitPost('schedule')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <Calendar className="h-3.5 w-3.5" /> Schedule Post
              </button>
            </HintAbbr>
<<<<<<< HEAD
            */}
            <HintAbbr title="Publish this post directly to your connected Facebook Page right now">
=======
            <HintAbbr title="Queue this post for immediate publishing via the background worker right now">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmitPost('publish_now')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
              >
                <Send className="h-3.5 w-3.5" /> Publish Now
              </button>
            </HintAbbr>
          </div>
        </div>
      </div>

      {/* RIGHT: Live Social Media Post Preview */}
      <div className="xl:col-span-5">
        <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Live Post Preview</h3>
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
<<<<<<< HEAD
              {(['FACEBOOK', 'INSTAGRAM'] as PlatformType[]).map((p) => (
=======
              {(['INSTAGRAM', 'FACEBOOK', 'LINKEDIN'] as PlatformType[]).map((p) => (
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                <button
                  key={p}
                  type="button"
                  onClick={() => setPreviewPlatform(p)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    previewPlatform === p
                      ? 'bg-white text-indigo-700 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  {p.charAt(0) + p.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Preview Frame */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Post Header */}
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 text-xs font-bold text-white">
                {(previewAccount?.accountName || activeClient?.name || 'B').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {previewAccount?.accountName || activeClient?.name || 'Brand Page'}
                </div>
                <div className="text-[10.5px] text-slate-400">
<<<<<<< HEAD
                  {previewPlatform === 'FACEBOOK'
                    ? 'Facebook Page • Preview'
                    : previewAccount?.username
                      ? `@${previewAccount.username}`
                      : 'Instagram Business • Preview'}
=======
                  {previewPlatform === 'LINKEDIN'
                    ? 'Company Page • Sponsored / Organic'
                    : previewPlatform === 'FACEBOOK'
                      ? 'Facebook Page • Just now'
                      : `@${previewAccount?.username || 'brand.official'}`}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                </div>
              </div>
            </div>

            {/* Caption above media on Facebook & LinkedIn */}
            {previewPlatform !== 'INSTAGRAM' && (
              <div className="whitespace-pre-line px-4 pb-3 text-xs leading-relaxed text-slate-800">
                {previewCaption}
                {previewTags && <div className="mt-1.5 font-medium text-indigo-600">{previewTags}</div>}
              </div>
            )}

            {/* Media Preview */}
            {selectedMedia[0] ? (
              <img
                src={selectedMedia[0].url}
                alt="Post Preview"
                className="max-h-72 w-full bg-slate-100 object-cover"
              />
            ) : (
              <div className="flex h-48 items-center justify-center bg-slate-100 text-xs text-slate-400">
                {previewPlatform === 'INSTAGRAM'
                  ? 'Attach an image or video for Instagram preview'
                  : 'Text-only post preview'}
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-slate-600">
              {previewPlatform === 'INSTAGRAM' ? (
                <>
                  <div className="flex items-center gap-3.5">
                    <Heart className="h-4 w-4" />
                    <MessageCircle className="h-4 w-4" />
                    <Share2 className="h-4 w-4" />
                  </div>
                  <Bookmark className="h-4 w-4" />
                </>
              ) : (
                <div className="flex w-full justify-around text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" /> Like</span>
                  <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> Comment</span>
                  <span className="inline-flex items-center gap-1"><Share2 className="h-3.5 w-3.5" /> Share</span>
                </div>
              )}
            </div>

            {/* Caption below media on Instagram */}
            {previewPlatform === 'INSTAGRAM' && (
              <div className="whitespace-pre-line px-4 pb-4 text-xs leading-relaxed text-slate-800">
<<<<<<< HEAD
                <span className="mr-1.5 font-bold">{previewAccount?.username || previewAccount?.accountName || 'instagram'}</span>
=======
                <span className="mr-1.5 font-bold">{previewAccount?.username || 'brand.official'}</span>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                {previewCaption}
                {previewTags && <div className="mt-1 font-medium text-indigo-600">{previewTags}</div>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <Modal
        open={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
<<<<<<< HEAD
        title="Select from Branch Media Library"
=======
        title="Select from Client Media Library"
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
        maxWidth="max-w-2xl"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {mediaLibrary.map((asset) => {
            const picked = selectedMedia.some((m) => m.id === asset.id);
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => {
                  setSelectedMedia((prev) =>
                    picked ? prev.filter((m) => m.id !== asset.id) : [...prev, asset]
                  );
                }}
                className={`overflow-hidden rounded-xl border text-left transition ${
                  picked ? 'border-indigo-500 ring-2 ring-indigo-500/30' : 'border-slate-200'
                }`}
              >
                <img src={asset.url} alt={asset.displayName} className="h-28 w-full object-cover" />
                <div className="truncate p-2 text-xs font-semibold text-slate-800">{asset.displayName}</div>
              </button>
            );
          })}
        </div>
      </Modal>

      {/* AI Assistant Modal */}
      <Modal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        title="AI Content Assistant"
        subtitle="Runs server-side via configured AI_PROVIDER (never exposes API keys in frontend)"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Post Topic / Brief</label>
            <textarea
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              rows={3}
              placeholder="e.g. Launch announcement for our summer cold brew coffee line with 20% early-bird discount"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Tone</label>
            <select
              value={aiTone}
              onChange={(e) => setAiTone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="engaging & professional">Engaging & Professional</option>
              <option value="playful & witty">Playful & Witty</option>
              <option value="bold & persuasive">Bold & Persuasive</option>
              <option value="executive thought leadership">Executive Thought Leadership</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAiOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
            >
              Close
            </button>
            <button
              type="button"
              disabled={aiLoading}
              onClick={runAiGenerate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Sparkles className="h-3.5 w-3.5" /> {aiLoading ? 'Generating...' : 'Generate Caption'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
