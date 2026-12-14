import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2, Upload, Save, Image as ImageIcon, Award, ShieldCheck, Users } from 'lucide-react';
import { apiFetch, GalleryAlbum, Achievement } from '@/lib/api';

// ==============================================================================
// 1. GALLERY & ACHIEVEMENTS
// ==============================================================================
export function AdminMediaPage() {
  const qc = useQueryClient();
  const [albumForm, setAlbumForm] = useState({ title: '', category: 'School Events', description: '' });
  const [selectedAlbumId, setSelectedAlbumId] = useState('');
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [achForm, setAchForm] = useState({
    studentName: '',
    className: 'Class X',
    academicYear: '2025-26',
    title: '',
  });
  const [achPhoto, setAchPhoto] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const { data: galleryData } = useQuery({
    queryKey: ['admin-gallery'],
    queryFn: () => apiFetch<{ albums: GalleryAlbum[] }>('/api/admin/gallery'),
  });

  const { data: achData } = useQuery({
    queryKey: ['admin-achievements'],
    queryFn: () => apiFetch<{ items: Achievement[] }>('/api/admin/achievements'),
  });

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/gallery', {
      method: 'POST',
      body: JSON.stringify({ ...albumForm, isPublished: true }),
    });
    setAlbumForm({ title: '', category: 'School Events', description: '' });
    qc.invalidateQueries({ queryKey: ['admin-gallery'] });
    setMsg('Album created.');
  };

  const handleUploadPhotos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlbumId || !photos?.length) return;
    const fd = new FormData();
    Array.from(photos).forEach((f) => fd.append('photos', f));
    await apiFetch(`/api/admin/gallery/${selectedAlbumId}/images`, { method: 'POST', body: fd });
    setPhotos(null);
    qc.invalidateQueries({ queryKey: ['admin-gallery'] });
    setMsg('Photos optimized to WebP and uploaded.');
  };

  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(achForm).forEach(([k, v]) => fd.append(k, v));
    fd.append('isPublished', 'true');
    fd.append('isVerified', 'true');
    if (achPhoto) fd.append('photo', achPhoto);
    await apiFetch('/api/admin/achievements', { method: 'POST', body: fd });
    setAchForm({ studentName: '', className: 'Class X', academicYear: '2025-26', title: '' });
    setAchPhoto(null);
    qc.invalidateQueries({ queryKey: ['admin-achievements'] });
    setMsg('Student achievement published.');
  };

  return (
    <div className="space-y-8">
      <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">
        Gallery &amp; Student Achievements
      </h1>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Album */}
        <form onSubmit={handleCreateAlbum} className="card-editorial p-6 bg-white space-y-3">
          <div className="flex items-center gap-2 font-serif-display text-lg font-bold text-[#00243D]">
            <ImageIcon className="w-5 h-5 text-[#03489F]" />
            <span>Create Gallery Album</span>
          </div>
          <input
            required
            value={albumForm.title}
            onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })}
            placeholder="Album Title"
            className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <select
            value={albumForm.category}
            onChange={(e) => setAlbumForm({ ...albumForm, category: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            {[
              'School Events',
              'Republic Day',
              'Independence Day',
              'Annual Functions',
              'Classroom Activities',
              'Sports',
              'Cultural Activities',
              'Islamic Events',
              'Celebrations',
            ].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="submit" className="px-5 py-2 rounded-full bg-[#03489F] text-white text-xs font-bold">
            Create Album
          </button>
        </form>

        {/* Upload Photos */}
        <form onSubmit={handleUploadPhotos} className="card-editorial p-6 bg-white space-y-3">
          <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
            Upload Photos to Album (Auto-optimized to WebP)
          </h3>
          <select
            required
            value={selectedAlbumId}
            onChange={(e) => setSelectedAlbumId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="">Select Album</option>
            {(galleryData?.albums || []).map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} ({a.images.length} photos)
              </option>
            ))}
          </select>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setPhotos(e.target.files)}
            className="text-xs"
          />
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#03489F] text-white text-xs font-bold">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Photos</span>
          </button>
        </form>
      </div>

      {/* Add Topper / Achievement */}
      <form onSubmit={handleAddAchievement} className="card-editorial p-6 bg-white space-y-3">
        <div className="flex items-center gap-2 font-serif-display text-lg font-bold text-[#00243D]">
          <Award className="w-5 h-5 text-[#FAA011]" />
          <span>Add Verified Student Topper / Achievement</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            required
            value={achForm.studentName}
            onChange={(e) => setAchForm({ ...achForm, studentName: e.target.value })}
            placeholder="Student Name"
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <input
            required
            value={achForm.className}
            onChange={(e) => setAchForm({ ...achForm, className: e.target.value })}
            placeholder="Class (e.g. Class X)"
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <input
            required
            value={achForm.academicYear}
            onChange={(e) => setAchForm({ ...achForm, academicYear: e.target.value })}
            placeholder="Academic Year"
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <input
            required
            value={achForm.title}
            onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
            placeholder="Achievement / Result"
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          />
        </div>
        <div className="flex items-center justify-between">
          <input type="file" accept="image/*" onChange={(e) => setAchPhoto(e.target.files?.[0] || null)} className="text-xs" />
          <button type="submit" className="px-5 py-2 rounded-full bg-[#03489F] text-white text-xs font-bold">
            Publish Achievement
          </button>
        </div>
      </form>

      <div className="card-editorial p-6 bg-white space-y-2">
        <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
          Published Achievements ({achData?.items?.length || 0})
        </h3>
        {(achData?.items || []).map((a) => (
          <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border border-[#E6F0F8] text-xs">
            <span>
              <strong>{a.studentName}</strong> ({a.className} • {a.academicYear}) — {a.title}
            </span>
            <button
              type="button"
              onClick={async () => {
                if (confirm('Delete this achievement?')) {
                  await apiFetch(`/api/admin/achievements/${a.id}`, { method: 'DELETE' });
                  qc.invalidateQueries({ queryKey: ['admin-achievements'] });
                }
              }}
              className="text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==============================================================================
// 2. MANDATORY DISCLOSURE
// ==============================================================================
export function AdminDisclosurePage() {
  const qc = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [valueInput, setValueInput] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);

  const { data } = useQuery({
    queryKey: ['admin-disclosure'],
    queryFn: () =>
      apiFetch<{
        items: Array<{
          id: string;
          section: string;
          label: string;
          value?: string | null;
          documentUrl?: string | null;
          isVerified: boolean;
        }>;
      }>('/api/admin/mandatory-disclosure'),
  });

  const handleSave = async (id: string) => {
    const fd = new FormData();
    fd.append('value', valueInput);
    fd.append('isVerified', 'true');
    if (docFile) fd.append('document', docFile);
    await apiFetch(`/api/admin/mandatory-disclosure/${id}`, { method: 'PATCH', body: fd });
    setEditingId(null);
    setDocFile(null);
    qc.invalidateQueries({ queryKey: ['admin-disclosure'] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-6 h-6 text-[#03489F]" />
        <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">
          Mandatory Public Disclosure CMS
        </h1>
      </div>
      <div className="card-editorial p-6 bg-white space-y-3">
        {(data?.items || []).map((item) => (
          <div key={item.id} className="p-4 rounded-xl border border-[#E6F0F8] space-y-2 text-xs">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#03489F]">{item.section}</span>
                <div className="font-bold text-sm text-[#00243D]">{item.label}</div>
                <div className="text-[#666666]">{item.value}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setValueInput(item.value || '');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#E6F0F8] text-[#03489F] font-bold"
              >
                Edit / Upload PDF
              </button>
            </div>
            {editingId === item.id && (
              <div className="pt-2 border-t border-[#E6F0F8] flex flex-wrap items-center gap-3">
                <input
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-gray-300 text-xs"
                />
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleSave(item.id)}
                  className="px-4 py-2 rounded-lg bg-[#03489F] text-white font-bold"
                >
                  Save &amp; Mark Verified
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ==============================================================================
// 3. SCHOOL SETTINGS & LEADERSHIP MESSAGES
// ==============================================================================
export function AdminSettingsPage() {
  const qc = useQueryClient();
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const { data } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () =>
      apiFetch<{ settings: Array<{ id: string; key: string; value: string; label?: string; group: string }> }>(
        '/api/admin/settings'
      ),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = Object.entries(edits).map(([key, value]) => ({ key, value }));
    if (payload.length === 0) return;
    await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings: payload }),
    });
    setSaved(true);
    qc.invalidateQueries({ queryKey: ['admin-settings'] });
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">
        School Information, About Us &amp; Leadership Messages
      </h1>
      {saved && (
        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold">
          School settings updated successfully.
        </div>
      )}
      <form onSubmit={handleSave} className="card-editorial p-6 bg-white space-y-4">
        {(data?.settings || []).map((s) => (
          <div key={s.id} className="space-y-1">
            <label className="block text-xs font-bold text-[#00243D]">
              {s.label || s.key} <span className="text-[#666666] font-normal">({s.group})</span>
            </label>
            <textarea
              rows={s.value.length > 120 ? 4 : 1}
              defaultValue={s.value}
              onChange={(e) => setEdits({ ...edits, [s.key]: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
            />
          </div>
        ))}
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#03489F] text-white text-xs font-bold"
        >
          <Save className="w-4 h-4" />
          <span>Save All Changes</span>
        </button>
      </form>
    </div>
  );
}

// ==============================================================================
// 4. CONTACT ENQUIRIES
// ==============================================================================
export function AdminContactsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin-contacts'],
    queryFn: () =>
      apiFetch<{
        items: Array<{
          id: string;
          name: string;
          phone: string;
          email?: string;
          subject: string;
          message: string;
          status: string;
          createdAt: string;
        }>;
      }>('/api/admin/contacts'),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">Contact Enquiries</h1>
      <div className="card-editorial p-6 bg-white space-y-3">
        {(data?.items || []).map((c) => (
          <div key={c.id} className="p-4 rounded-xl border border-[#E6F0F8] space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <strong className="text-sm text-[#00243D]">{c.subject}</strong>
              <button
                type="button"
                onClick={async () => {
                  if (confirm('Delete contact message?')) {
                    await apiFetch(`/api/admin/contacts/${c.id}`, { method: 'DELETE' });
                    qc.invalidateQueries({ queryKey: ['admin-contacts'] });
                  }
                }}
                className="text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[#03489F] font-semibold">
              {c.name} • {c.phone} {c.email ? `• ${c.email}` : ''}
            </div>
            <p className="text-[#666666]">{c.message}</p>
          </div>
        ))}
        {!data?.items?.length && <p className="text-sm text-[#666666]">No contact messages yet.</p>}
      </div>
    </div>
  );
}

// ==============================================================================
// 5. USERS & ROLES (SUPER ADMIN)
// ==============================================================================
export function AdminUsersPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', email: '', password: '', roleId: '' });

  const { data } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () =>
      apiFetch<{
        users: Array<{
          id: string;
          name: string;
          email: string;
          isActive: boolean;
          role: { id: string; name: string; displayName: string };
        }>;
        roles: Array<{ id: string; name: string; displayName: string }>;
      }>('/api/admin/users'),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ ...form, roleId: form.roleId || data?.roles[0]?.id }),
    });
    setForm({ name: '', email: '', password: '', roleId: '' });
    qc.invalidateQueries({ queryKey: ['admin-users'] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Users className="w-6 h-6 text-[#03489F]" />
        <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">
          Users &amp; Role-Based Access Control
        </h1>
      </div>

      <form onSubmit={handleCreate} className="card-editorial p-6 bg-white space-y-3">
        <h2 className="font-serif-display text-lg font-bold text-[#00243D]">Create Admin User</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full Name"
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <input
            required
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Strong Password"
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <select
            value={form.roleId || data?.roles[0]?.id || ''}
            onChange={(e) => setForm({ ...form, roleId: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            {(data?.roles || []).map((r) => (
              <option key={r.id} value={r.id}>
                {r.displayName}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="px-5 py-2 rounded-full bg-[#03489F] text-white text-xs font-bold">
          Create User
        </button>
      </form>

      <div className="card-editorial p-6 bg-white space-y-2">
        {(data?.users || []).map((u) => (
          <div key={u.id} className="flex items-center justify-between p-3 rounded-xl border border-[#E6F0F8] text-xs">
            <div>
              <strong className="text-[#00243D]">{u.name}</strong> ({u.email}) —{' '}
              <span className="text-[#03489F] font-semibold">{u.role.displayName}</span>
            </div>
            <button
              type="button"
              onClick={async () => {
                await apiFetch(`/api/admin/users/${u.id}`, {
                  method: 'PATCH',
                  body: JSON.stringify({ isActive: !u.isActive }),
                });
                qc.invalidateQueries({ queryKey: ['admin-users'] });
              }}
              className={`px-3 py-1 rounded-full font-bold ${
                u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
              }`}
            >
              {u.isActive ? 'Active' : 'Disabled'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
