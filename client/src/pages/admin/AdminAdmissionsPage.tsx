import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Upload, FileText, Search } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const STATUSES = ['NEW', 'CONTACTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CLOSED'];

export function AdminAdmissionsPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [prospectusFile, setProspectusFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ['admin-admissions', statusFilter, search],
    queryFn: () =>
      apiFetch<{ items: Array<Record<string, string>>; total: number }>(
        `/api/admin/admissions?status=${statusFilter}&search=${encodeURIComponent(search)}`
      ),
  });

  const { data: docsData } = useQuery({
    queryKey: ['admin-admission-docs'],
    queryFn: () =>
      apiFetch<{ items: Array<{ id: string; title: string; isMandatory: boolean; isVerified: boolean }> }>(
        '/api/admin/admission-documents'
      ),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiFetch(`/api/admin/admissions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-admissions'] });
      setMsg('Enquiry status updated.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/admissions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-admissions'] });
      setMsg('Enquiry deleted.');
    },
  });

  const handleUploadProspectus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prospectusFile) return;
    const fd = new FormData();
    fd.append('title', 'School Prospectus');
    fd.append('docType', 'PROSPECTUS');
    fd.append('file', prospectusFile);
    await apiFetch('/api/admin/documents', { method: 'POST', body: fd });
    setProspectusFile(null);
    setMsg('School Prospectus PDF uploaded and published.');
  };

  const handleAddDocReq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    await apiFetch('/api/admin/admission-documents', {
      method: 'POST',
      body: JSON.stringify({ title: docTitle, isMandatory: true, isVerified: true }),
    });
    setDocTitle('');
    qc.invalidateQueries({ queryKey: ['admin-admission-docs'] });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">
          Admissions &amp; Enquiries Management
        </h1>
        <p className="text-sm text-[#666666]">
          Track online admission enquiries, configure required documents, and upload the School
          Prospectus.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      {/* Enquiries Table */}
      <div className="card-editorial p-6 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, ref #, phone..."
              className="pl-9 pr-4 py-2 rounded-xl border border-gray-300 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
          >
            <option value="ALL">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E6F0F8] text-[#666666]">
                <th className="py-2.5 pr-3">Reference</th>
                <th className="py-2.5 pr-3">Student &amp; Parents</th>
                <th className="py-2.5 pr-3">Class</th>
                <th className="py-2.5 pr-3">Contact</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6F0F8]">
              {(data?.items || []).map((eq) => (
                <tr key={eq.id}>
                  <td className="py-3 pr-3 font-mono font-bold text-[#03489F]">
                    {eq.referenceNumber}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="font-bold text-[#00243D]">{eq.studentName}</div>
                    <div className="text-[#666666]">
                      F: {eq.fatherName} • M: {eq.motherName}
                    </div>
                  </td>
                  <td className="py-3 pr-3 font-semibold">{eq.applyingForClass}</td>
                  <td className="py-3 pr-3">
                    <div>{eq.mobileNumber}</div>
                    <div className="text-[#666666]">{eq.email || ''}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      value={eq.status}
                      onChange={(e) =>
                        statusMutation.mutate({ id: eq.id, status: e.target.value })
                      }
                      className="px-2.5 py-1 rounded-lg border border-gray-300 text-xs font-semibold"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('Delete this enquiry?')) deleteMutation.mutate(eq.id);
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {!data?.items?.length && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#666666]">
                    No enquiries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Prospectus & Required Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleUploadProspectus} className="card-editorial p-6 bg-white space-y-4">
          <div className="flex items-center gap-2 font-serif-display text-lg font-bold text-[#00243D]">
            <FileText className="w-5 h-5 text-[#03489F]" />
            <span>Upload / Replace School Prospectus (PDF)</span>
          </div>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setProspectusFile(e.target.files?.[0] || null)}
            className="block w-full text-xs text-[#666666]"
          />
          <button
            type="submit"
            disabled={!prospectusFile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#03489F] text-white text-xs font-bold disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Prospectus</span>
          </button>
        </form>

        <div className="card-editorial p-6 bg-white space-y-4">
          <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
            Required Documents Checklist
          </h3>
          <form onSubmit={handleAddDocReq} className="flex gap-2">
            <input
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Add required document..."
              className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#03489F] text-white text-xs font-bold"
            >
              Add
            </button>
          </form>
          <ul className="space-y-2 text-xs">
            {(docsData?.items || []).map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#E6F0F8]/40"
              >
                <span className="font-semibold text-[#00243D]">{d.title}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/admission-documents/${d.id}`, { method: 'DELETE' });
                    qc.invalidateQueries({ queryKey: ['admin-admission-docs'] });
                  }}
                  className="text-red-600 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
