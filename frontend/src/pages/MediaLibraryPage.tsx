<<<<<<< HEAD
import React, { useCallback, useEffect, useState } from 'react';
=======
import React, { useEffect, useState } from 'react';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { Folder, FolderPlus, Upload, Search, Trash2, Edit3, Image as ImageIcon, Film } from 'lucide-react';
import type { ClientItem, MediaAsset, MediaFolder } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { HintAbbr } from '../components/HintAbbr';
<<<<<<< HEAD
import { getBranchOptionLabel } from '../utils/branchLocation';
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

export function MediaLibraryPage({
  clients,
  selectedClientId,
}: {
  clients: ClientItem[];
  selectedClientId: string;
}) {
  const { can } = useAuth();
  const { notify } = useToast();
<<<<<<< HEAD
  const [manualClientId, setManualClientId] = useState('');
  const clientId = selectedClientId || manualClientId || clients[0]?.id || '';
=======
  const [clientId, setClientId] = useState(selectedClientId || clients[0]?.id || '');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const [folders, setFolders] = useState<MediaFolder[]>([]);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [renameTarget, setRenameTarget] = useState<MediaAsset | null>(null);
  const [renameValue, setRenameValue] = useState('');

<<<<<<< HEAD
  const load = useCallback(async () => {
=======
  useEffect(() => {
    if (selectedClientId) setClientId(selectedClientId);
  }, [selectedClientId]);

  async function load() {
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    if (!clientId) return;
    const params = new URLSearchParams({ clientId, limit: '60' });
    if (activeFolderId) params.set('folderId', activeFolderId);
    if (search.trim()) params.set('search', search.trim());

    const [fRes, aRes] = await Promise.all([
      apiRequest<MediaFolder[]>(`/media/folders?clientId=${clientId}`),
      apiRequest<MediaAsset[]>(`/media?${params.toString()}`),
    ]);
    setFolders(fRes.data);
    setAssets(aRes.data);
<<<<<<< HEAD
  }, [clientId, activeFolderId, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);
=======
  }

  useEffect(() => {
    load();
  }, [clientId, activeFolderId]);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  async function handleCreateFolder(e: React.FormEvent) {
    e.preventDefault();
    if (!newFolderName.trim() || !clientId) return;
    try {
      await apiRequest('/media/folders', {
        method: 'POST',
        body: JSON.stringify({ clientId, name: newFolderName.trim() }),
      });
      setNewFolderName('');
      notify('Folder created');
      await load();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to create folder', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !clientId) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('clientId', clientId);
    if (activeFolderId && activeFolderId !== 'root') formData.append('folderId', activeFolderId);
    try {
      await apiRequest('/media/upload', { method: 'POST', body: formData });
      notify('Media file uploaded');
      await load();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to upload media', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleRename(e: React.FormEvent) {
    e.preventDefault();
    if (!renameTarget) return;
    try {
      await apiRequest(`/media/${renameTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ displayName: renameValue }),
      });
      setRenameTarget(null);
      notify('File renamed');
      await load();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to rename media', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  async function handleDelete(assetId: string) {
    try {
      await apiRequest(`/media/${assetId}`, { method: 'DELETE' });
      notify('Media asset deleted');
      await load();
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Failed to delete media', 'error');
=======
    } catch (err: any) {
      notify(err.message, 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Folder Sidebar */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs lg:col-span-3">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
<<<<<<< HEAD
            Branch Library
=======
            Client Library
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
          </label>
          <select
            value={clientId}
            onChange={(e) => {
<<<<<<< HEAD
              setManualClientId(e.target.value);
=======
              setClientId(e.target.value);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
              setActiveFolderId('');
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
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

        <div className="space-y-1">
          <button
            onClick={() => setActiveFolderId('')}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold ${
              activeFolderId === '' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-2"><Folder className="h-4 w-4" /> All Media</span>
          </button>
          {folders.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFolderId(f.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold ${
                activeFolderId === f.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2 truncate"><Folder className="h-4 w-4" /> {f.name}</span>
              <span className="text-[10.5px] text-slate-400">{f._count?.assets ?? 0}</span>
            </button>
          ))}
        </div>

        {can('media:write') && (
          <form onSubmit={handleCreateFolder} className="flex gap-1.5 border-t border-slate-100 pt-3">
            <input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="New folder..."
              className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-2.5 text-white hover:bg-indigo-600"
              title="Create Folder"
            >
              <FolderPlus className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>

      {/* Right Media Grid */}
      <div className="space-y-4 lg:col-span-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              placeholder="Search media files..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {can('media:write') && (
            <HintAbbr title="Upload reusable image or video assets to cloud/local storage and save metadata in MySQL">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700">
                <Upload className="h-4 w-4" /> Upload Image / Video
                <input type="file" accept="image/*,video/mp4,video/quicktime" className="hidden" onChange={handleUpload} />
              </label>
            </HintAbbr>
          )}
        </div>

        {assets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-400">
            No media assets in this folder yet. Upload images or videos to reuse across campaigns.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition hover:shadow-md"
              >
                <div
                  onClick={() => setPreviewAsset(asset)}
                  className="relative h-44 cursor-pointer overflow-hidden bg-slate-100"
                >
                  {asset.mediaType === 'VIDEO' ? (
                    <video src={asset.url} className="h-full w-full object-cover" />
                  ) : (
                    <img
                      src={asset.url}
                      alt={asset.displayName}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {asset.mediaType === 'VIDEO' ? <Film className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                    {asset.mediaType}
                  </span>
                </div>
                <div className="p-3.5">
                  <div className="truncate text-xs font-bold text-slate-900">{asset.displayName}</div>
                  <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{(asset.fileSizeBytes / 1024).toFixed(0)} KB</span>
                    <span>{asset.folder?.name || 'Root'}</span>
                  </div>
                  <div className="mt-3 flex justify-end gap-1.5 border-t border-slate-100 pt-2.5">
                    {can('media:write') && (
                      <button
                        onClick={() => {
                          setRenameTarget(asset);
                          setRenameValue(asset.displayName);
                        }}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <Edit3 className="inline h-3 w-3 mr-1" /> Rename
                      </button>
                    )}
                    {can('media:delete') && (
                      <button
                        onClick={() => handleDelete(asset.id)}
                        className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview Lightbox */}
      <Modal
        open={Boolean(previewAsset)}
        onClose={() => setPreviewAsset(null)}
        title={previewAsset?.displayName || 'Preview'}
        subtitle={previewAsset ? `${previewAsset.mimeType} • ${(previewAsset.fileSizeBytes / 1024).toFixed(1)} KB` : ''}
        maxWidth="max-w-2xl"
      >
        {previewAsset && (
          previewAsset.mediaType === 'VIDEO' ? (
            <video src={previewAsset.url} controls className="max-h-[65vh] w-full rounded-xl" />
          ) : (
            <img src={previewAsset.url} alt={previewAsset.displayName} className="max-h-[65vh] w-full rounded-xl object-contain" />
          )
        )}
      </Modal>

      {/* Rename Modal */}
      <Modal open={Boolean(renameTarget)} onClose={() => setRenameTarget(null)} title="Rename Media Asset">
        <form onSubmit={handleRename} className="space-y-4">
          <input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRenameTarget(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
