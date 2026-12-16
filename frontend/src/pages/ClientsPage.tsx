import React, { useState } from 'react';
import { Plus, Search, Building2, Globe, Mail, ShieldCheck, Power, Eye, Edit3 } from 'lucide-react';
import type { ClientItem } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { PlatformBadge } from '../components/PlatformBadge';
import { Modal } from '../components/Modal';
import { HintAbbr } from '../components/HintAbbr';

export function ClientsPage({
  clients,
  onRefresh,
}: {
  clients: ClientItem[];
  onRefresh: () => Promise<void>;
}) {
  const { can } = useAuth();
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientItem | null>(null);
  const [detailClient, setDetailClient] = useState<any>(null);

  // Form state
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [requiresClientApproval, setRequiresClientApproval] = useState(true);
  const [notes, setNotes] = useState('');

  const filtered = clients.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.clientCode.toLowerCase().includes(q) ||
      (c.industry || '').toLowerCase().includes(q)
    );
  });

  function openCreate() {
    setEditing(null);
    setName('');
    setIndustry('');
    setWebsite('');
    setContactName('');
    setContactEmail('');
    setTimezone('Asia/Kolkata');
    setRequiresClientApproval(true);
    setNotes('');
    setModalOpen(true);
  }

  function openEdit(c: ClientItem) {
    setEditing(c);
    setName(c.name);
    setIndustry(c.industry || '');
    setWebsite(c.website || '');
    setContactName(c.contactName || '');
    setContactEmail(c.contactEmail || '');
    setTimezone(c.timezone || 'UTC');
    setRequiresClientApproval(c.requiresClientApproval);
    setNotes(c.notes || '');
    setModalOpen(true);
  }

  async function openDetail(clientId: string) {
    try {
      const res = await apiRequest(`/clients/${clientId}`);
      setDetailClient(res.data);
    } catch (err: any) {
      notify(err.message, 'error');
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        name,
        industry,
        website,
        contactName,
        contactEmail,
        timezone,
        requiresClientApproval,
        notes,
      };
      if (editing) {
        await apiRequest(`/clients/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        notify('Client details updated');
      } else {
        await apiRequest('/clients', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('New client workspace created');
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      notify(err.message, 'error');
    }
  }

  async function toggleActive(client: ClientItem) {
    try {
      const action = client.isActive ? 'deactivate' : 'activate';
      await apiRequest(`/clients/${client.id}/${action}`, { method: 'PATCH' });
      notify(`Client ${client.isActive ? 'deactivated' : 'activated'}`);
      await onRefresh();
    } catch (err: any) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client by name, ID, or industry..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        {can('clients:write') && (
          <HintAbbr title="Create a new isolated client workspace with a unique Client ID (e.g., CL-1004)">
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" /> Add New Client
            </button>
          </HintAbbr>
        )}
      </div>

      {/* Client Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{c.name}</h3>
                    </div>
                    <div className="text-xs text-slate-400">
                      <code>{c.clientCode}</code> • {c.industry || 'General'}
                    </div>
                  </div>
                </div>
                <StatusBadge status={c.isActive ? 'ACTIVE' : 'INACTIVE'} />
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                {c.contactEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" /> {c.contactName ? `${c.contactName} • ` : ''}{c.contactEmail}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-slate-400" /> Timezone: {c.timezone}
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Client Approval:{' '}
                  <span className="font-semibold text-slate-800">
                    {c.requiresClientApproval ? 'Required' : 'Optional'}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
                <div>
                  <div className="text-base font-bold text-slate-900">{c._count?.socialAccounts ?? 0}</div>
                  <div className="text-[10.5px] text-slate-500">Accounts</div>
                </div>
                <div>
                  <div className="text-base font-bold text-slate-900">{c._count?.posts ?? 0}</div>
                  <div className="text-[10.5px] text-slate-500">Posts</div>
                </div>
                <div>
                  <div className="text-base font-bold text-slate-900">{c._count?.clientUsers ?? 0}</div>
                  <div className="text-[10.5px] text-slate-500">Team</div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <HintAbbr title="Inspect client profile, connected social accounts, and assigned agency team members">
                <button
                  onClick={() => openDetail(c.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" /> View Profile
                </button>
              </HintAbbr>
              {can('clients:write') && (
                <div className="flex items-center gap-1.5">
                  <HintAbbr title="Edit client name, industry, timezone, approval requirement, or contact info">
                    <button
                      onClick={() => openEdit(c)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="inline h-3 w-3 mr-1" /> Edit
                    </button>
                  </HintAbbr>
                  <HintAbbr title={c.isActive ? 'Deactivate this client workspace to pause new scheduling' : 'Reactivate this client workspace'}>
                    <button
                      onClick={() => toggleActive(c)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Power className="h-3.5 w-3.5" />
                    </button>
                  </HintAbbr>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Agency Client'}
        subtitle="Each client gets an isolated workspace and unique Client ID"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Client Name *</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                placeholder="UrbanBite Organics"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Industry</label>
              <input
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                placeholder="D2C Food & Beverage"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
                <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Contact Name</label>
              <input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Contact Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Website</label>
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                placeholder="https://clientbrand.com"
              />
            </div>
            <div className="col-span-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={requiresClientApproval}
                  onChange={(e) => setRequiresClientApproval(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                Require Client Approval before scheduling posts
              </label>
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {editing ? 'Save Changes' : 'Create Client'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Client Detail Modal */}
      <Modal
        open={Boolean(detailClient)}
        onClose={() => setDetailClient(null)}
        title={detailClient?.name || 'Client Profile'}
        subtitle={detailClient ? `${detailClient.clientCode} • ${detailClient.industry || 'Agency Client'}` : ''}
        maxWidth="max-w-2xl"
      >
        {detailClient && (
          <div className="space-y-5 text-xs">
            {detailClient.notes && (
              <div className="rounded-xl bg-slate-50 p-3 text-slate-700">{detailClient.notes}</div>
            )}

            <div>
              <h4 className="mb-2 font-bold text-slate-900">
                Connected Social Accounts ({detailClient.socialAccounts?.length || 0})
              </h4>
              <div className="space-y-2">
                {detailClient.socialAccounts?.map((acc: any) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <PlatformBadge platform={acc.platformType} size="xs" />
                      <span className="font-semibold text-slate-900">{acc.accountName}</span>
                    </div>
                    <StatusBadge status={acc.connectionStatus} />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-slate-900">
                Assigned Team Members ({detailClient.clientUsers?.length || 0})
              </h4>
              <div className="space-y-2">
                {detailClient.clientUsers?.map((m: any) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">
                        {m.user.firstName} {m.user.lastName}
                      </span>
                      <span className="ml-2 text-slate-400">{m.user.email}</span>
                    </div>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-indigo-700">
                      {m.accessLevel}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
