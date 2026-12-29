import React, { useState } from 'react';
<<<<<<< HEAD
import { Plus, Search, Building2, Globe, MapPin, Mail, ShieldCheck, Power, Eye, Edit3 } from 'lucide-react';
=======
import { Plus, Search, Building2, Globe, Mail, ShieldCheck, Power, Eye, Edit3 } from 'lucide-react';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import type { ClientItem } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { PlatformBadge } from '../components/PlatformBadge';
import { Modal } from '../components/Modal';
import { HintAbbr } from '../components/HintAbbr';
<<<<<<< HEAD
import { getBranchLocation } from '../utils/branchLocation';

interface ClientDetail extends ClientItem {
  socialAccounts?: Array<{
    id: string;
    platformType: 'FACEBOOK' | 'INSTAGRAM' | 'LINKEDIN';
    accountName: string;
    connectionStatus: string;
  }>;
  clientUsers?: Array<{
    id: string;
    accessLevel: string;
    user: { firstName: string; lastName: string; email: string };
  }>;
}

export function ClientsPage({
  clients,
  clientsLoading,
  onRefresh,
}: {
  clients: ClientItem[];
  clientsLoading: boolean;
  onRefresh: () => Promise<void>;
}) {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
=======

export function ClientsPage({
  clients,
  onRefresh,
}: {
  clients: ClientItem[];
  onRefresh: () => Promise<void>;
}) {
  const { can } = useAuth();
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientItem | null>(null);
<<<<<<< HEAD
  const [detailClient, setDetailClient] = useState<ClientDetail | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
=======
  const [detailClient, setDetailClient] = useState<any>(null);

  // Form state
  const [name, setName] = useState('');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
  const branchLocations = clients.map(getBranchLocation).filter((location) => location !== undefined);
  const availableCities = Array.from(
    new Set(branchLocations.map((location) => location?.city).filter((value): value is string => Boolean(value)))
  ).sort();
  const availableCountries = Array.from(
    new Set(branchLocations.map((location) => location?.country).filter((value): value is string => Boolean(value)))
  ).sort();
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  function openCreate() {
    setEditing(null);
    setName('');
<<<<<<< HEAD
    setCity('');
    setCountry('');
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
    const location = getBranchLocation(c);
    setCity(location?.city || '');
    setCountry(location?.country || '');
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
      const res = await apiRequest<ClientDetail>(`/clients/${clientId}`);
      setDetailClient(res.data);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to load branch details', 'error');
=======
      const res = await apiRequest(`/clients/${clientId}`);
      setDetailClient(res.data);
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        name,
<<<<<<< HEAD
        city,
        country,
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
        notify('Branch details updated');
=======
        notify('Client details updated');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      } else {
        await apiRequest('/clients', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
<<<<<<< HEAD
        notify('New branch workspace created');
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to save branch', 'error');
=======
        notify('New client workspace created');
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function toggleActive(client: ClientItem) {
    try {
      const action = client.isActive ? 'deactivate' : 'activate';
      await apiRequest(`/clients/${client.id}/${action}`, { method: 'PATCH' });
<<<<<<< HEAD
      notify(`Branch ${client.isActive ? 'deactivated' : 'activated'}`);
      await onRefresh();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to update branch status', 'error');
=======
      notify(`Client ${client.isActive ? 'deactivated' : 'activated'}`);
      await onRefresh();
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
            placeholder="Search branch by name, ID, or industry..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        {isSuperAdmin && (
          <HintAbbr title="Super Admin only: Create a branch workspace with a unique branch ID">
=======
            placeholder="Search client by name, ID, or industry..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        {can('clients:write') && (
          <HintAbbr title="Create a new isolated client workspace with a unique Client ID (e.g., CL-1004)">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
<<<<<<< HEAD
              <Plus className="h-4 w-4" /> Add New Branch
=======
              <Plus className="h-4 w-4" /> Add New Client
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            </button>
          </HintAbbr>
        )}
      </div>

<<<<<<< HEAD
      {/* Branch Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {clientsLoading
          ? Array.from({ length: 6 }, (_, index) => (
              <div
                key={`branch-skeleton-${index}`}
                aria-hidden="true"
                className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-slate-100" />
                  <div className="space-y-2">
                    <div className="h-3 w-40 rounded bg-slate-100" />
                    <div className="h-2.5 w-24 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="mt-6 space-y-3">
                  <div className="h-2.5 w-32 rounded bg-slate-100" />
                  <div className="h-2.5 w-44 rounded bg-slate-100" />
                  <div className="h-12 rounded-xl bg-slate-100" />
                </div>
              </div>
            ))
          : filtered.length === 0
            ? (
                <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                  {clients.length === 0
                    ? 'No branches created yet. Click "Add New Branch" to create your first workspace.'
                    : 'No branches match your search.'}
                </div>
              )
            : filtered.map((c) => (
=======
      {/* Client Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
                {(() => {
                  const location = getBranchLocation(c);
                  const label = [location?.city, location?.country].filter(Boolean).join(', ');
                  return label ? (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {label}
                    </div>
                  ) : null;
                })()}
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                {c.contactEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" /> {c.contactName ? `${c.contactName} • ` : ''}{c.contactEmail}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-slate-400" /> Timezone: {c.timezone}
                </div>
                <div className="flex items-center gap-2">
<<<<<<< HEAD
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Branch Approval:{' '}
=======
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Client Approval:{' '}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
              <HintAbbr title="Inspect branch profile, connected social accounts, and assigned agency team members">
=======
              <HintAbbr title="Inspect client profile, connected social accounts, and assigned agency team members">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                <button
                  onClick={() => openDetail(c.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" /> View Profile
                </button>
              </HintAbbr>
<<<<<<< HEAD
              {isSuperAdmin && (
                <div className="flex items-center gap-1.5">
                  <HintAbbr title="Edit branch name, industry, timezone, approval requirement, or contact info">
=======
              {can('clients:write') && (
                <div className="flex items-center gap-1.5">
                  <HintAbbr title="Edit client name, industry, timezone, approval requirement, or contact info">
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
                    <button
                      onClick={() => openEdit(c)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="inline h-3 w-3 mr-1" /> Edit
                    </button>
                  </HintAbbr>
<<<<<<< HEAD
                  <HintAbbr title={c.isActive ? 'Deactivate this branch workspace to pause new scheduling' : 'Reactivate this branch workspace'}>
=======
                  <HintAbbr title={c.isActive ? 'Deactivate this client workspace to pause new scheduling' : 'Reactivate this client workspace'}>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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

<<<<<<< HEAD
      {/* Create / Edit Branch Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Branch'}
        subtitle="Each branch gets an isolated workspace and unique branch ID"
=======
      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Agency Client'}
        subtitle="Each client gets an isolated workspace and unique Client ID"
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
<<<<<<< HEAD
              <label className="mb-1 block text-xs font-semibold text-slate-700">Branch Name *</label>
=======
              <label className="mb-1 block text-xs font-semibold text-slate-700">Client Name *</label>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
<<<<<<< HEAD
                placeholder="Pumo Technovation Gandhipuram"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">City *</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                list="branch-city-options"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                placeholder="City"
              />
              <datalist id="branch-city-options">
                {availableCities.map((option) => <option key={option} value={option} />)}
              </datalist>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Country *</label>
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
                list="branch-country-options"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                placeholder="Country"
              />
              <datalist id="branch-country-options">
                {availableCountries.map((option) => <option key={option} value={option} />)}
              </datalist>
            </div>
            <div>
=======
                placeholder="UrbanBite Organics"
              />
            </div>
            <div>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
                placeholder="https://pumotechnovation.com"
=======
                placeholder="https://clientbrand.com"
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
                Require Branch Approval before scheduling posts
=======
                Require Client Approval before scheduling posts
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
              {editing ? 'Save Changes' : 'Create Branch'}
=======
              {editing ? 'Save Changes' : 'Create Client'}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            </button>
          </div>
        </form>
      </Modal>

<<<<<<< HEAD
      {/* Branch Detail Modal */}
      <Modal
        open={Boolean(detailClient)}
        onClose={() => setDetailClient(null)}
        title={detailClient?.name || 'Branch Profile'}
        subtitle={detailClient ? `${detailClient.clientCode} • ${detailClient.industry || 'Branch'}` : ''}
=======
      {/* Client Detail Modal */}
      <Modal
        open={Boolean(detailClient)}
        onClose={() => setDetailClient(null)}
        title={detailClient?.name || 'Client Profile'}
        subtitle={detailClient ? `${detailClient.clientCode} • ${detailClient.industry || 'Agency Client'}` : ''}
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
                {detailClient.socialAccounts?.map((acc) => (
=======
                {detailClient.socialAccounts?.map((acc: any) => (
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
                {detailClient.clientUsers?.map((m) => (
=======
                {detailClient.clientUsers?.map((m: any) => (
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
