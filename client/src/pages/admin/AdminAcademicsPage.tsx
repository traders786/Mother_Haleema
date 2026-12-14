import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, CheckCircle2, Globe, EyeOff, Upload } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function AdminAcademicsPage() {
  const qc = useQueryClient();
  const [newYear, setNewYear] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [syllabusForm, setSyllabusForm] = useState({
    academicYearId: '',
    classId: '',
    subjectId: '',
    title: '',
    overview: '',
    learningOutcomes: '',
  });
  const [syllabusPdf, setSyllabusPdf] = useState<File | null>(null);
  const [chapterInput, setChapterInput] = useState<{ syllabusId: string; termName: string; title: string; topicsText: string }>({
    syllabusId: '',
    termName: 'Term 1',
    title: '',
    topicsText: '',
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const { data: yearsData } = useQuery({
    queryKey: ['admin-years'],
    queryFn: () =>
      apiFetch<{ years: Array<{ id: string; name: string; isCurrent: boolean; isArchived: boolean }> }>(
        '/api/admin/academics/academic-years'
      ),
  });

  const { data: classesData } = useQuery({
    queryKey: ['admin-classes'],
    queryFn: () =>
      apiFetch<{
        classes: Array<{
          id: string;
          name: string;
          subjects: Array<{ id: string; name: string }>;
        }>;
      }>('/api/admin/academics/classes'),
  });

  const { data: syllabiData } = useQuery({
    queryKey: ['admin-syllabi'],
    queryFn: () =>
      apiFetch<{
        syllabi: Array<{
          id: string;
          title: string;
          isPublished: boolean;
          isDraft: boolean;
          pdfUrl?: string | null;
          academicYear: { name: string };
          schoolClass: { name: string };
          subject: { name: string };
          terms: Array<{ id: string; name: string; chapters: Array<{ id: string; title: string }> }>;
        }>;
      }>('/api/admin/academics/syllabi'),
  });

  const classes = classesData?.classes || [];
  const activeClass = classes.find((c) => c.id === (selectedClassId || classes[0]?.id));
  const formClass = classes.find((c) => c.id === syllabusForm.classId);

  const handleCreateYear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newYear.trim()) return;
    await apiFetch('/api/admin/academics/academic-years', {
      method: 'POST',
      body: JSON.stringify({ name: newYear.trim(), isCurrent: false }),
    });
    setNewYear('');
    qc.invalidateQueries({ queryKey: ['admin-years'] });
    setStatusMsg('Academic year created.');
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass || !newSubjectName.trim()) return;
    await apiFetch('/api/admin/academics/subjects', {
      method: 'POST',
      body: JSON.stringify({ classId: activeClass.id, name: newSubjectName.trim() }),
    });
    setNewSubjectName('');
    qc.invalidateQueries({ queryKey: ['admin-classes'] });
    setStatusMsg('Subject added.');
  };

  const handleSaveSyllabus = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('academicYearId', syllabusForm.academicYearId);
    fd.append('classId', syllabusForm.classId);
    fd.append('subjectId', syllabusForm.subjectId);
    fd.append('title', syllabusForm.title);
    fd.append('overview', syllabusForm.overview);
    fd.append('learningOutcomes', syllabusForm.learningOutcomes);
    fd.append('isPublished', 'true');
    fd.append('isDraft', 'false');
    if (syllabusPdf) fd.append('pdf', syllabusPdf);

    await apiFetch('/api/admin/academics/syllabi', { method: 'POST', body: fd });
    setSyllabusPdf(null);
    qc.invalidateQueries({ queryKey: ['admin-syllabi'] });
    setStatusMsg('Syllabus saved & published.');
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterInput.syllabusId || !chapterInput.title.trim()) return;
    await apiFetch(`/api/admin/academics/syllabi/${chapterInput.syllabusId}/chapters`, {
      method: 'POST',
      body: JSON.stringify(chapterInput),
    });
    setChapterInput({ ...chapterInput, title: '', topicsText: '' });
    qc.invalidateQueries({ queryKey: ['admin-syllabi'] });
    setStatusMsg('Chapter added to syllabus.');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">
          Academics, Subjects &amp; Syllabus CMS
        </h1>
        <p className="text-sm text-[#666666]">
          Manage academic years, customize class-wise subjects, upload syllabus PDFs, and publish
          syllabi.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Academic Years */}
        <div className="card-editorial p-6 bg-white space-y-4">
          <h2 className="font-serif-display text-lg font-bold text-[#00243D]">Academic Years</h2>
          <form onSubmit={handleCreateYear} className="flex gap-2">
            <input
              value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
              placeholder="e.g. 2027-28"
              className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#03489F] text-white text-xs font-bold"
            >
              Create Year
            </button>
          </form>
          <div className="space-y-2">
            {(yearsData?.years || []).map((y) => (
              <div
                key={y.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#E6F0F8]/40 text-xs"
              >
                <span className="font-bold text-[#00243D]">
                  {y.name} {y.isCurrent ? '(Current)' : y.isArchived ? '(Archived)' : ''}
                </span>
                <div className="flex gap-2">
                  {!y.isCurrent && (
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/academics/academic-years/${y.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ isCurrent: true, isArchived: false }),
                        });
                        qc.invalidateQueries({ queryKey: ['admin-years'] });
                      }}
                      className="text-[#03489F] font-semibold hover:underline"
                    >
                      Set Current
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Class Subjects */}
        <div className="card-editorial p-6 bg-white space-y-4">
          <h2 className="font-serif-display text-lg font-bold text-[#00243D]">
            Class-wise Subjects
          </h2>
          <select
            value={activeClass?.id || ''}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <form onSubmit={handleAddSubject} className="flex gap-2">
            <input
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              placeholder="New subject name..."
              className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#03489F] text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {(activeClass?.subjects || []).map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F0F8] text-[#03489F] text-xs font-semibold"
              >
                {s.name}
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Remove subject "${s.name}"?`)) {
                      await apiFetch(`/api/admin/academics/subjects/${s.id}`, {
                        method: 'DELETE',
                      });
                      qc.invalidateQueries({ queryKey: ['admin-classes'] });
                    }
                  }}
                  className="text-red-600 font-bold ml-1"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Create / Update Syllabus */}
      <form onSubmit={handleSaveSyllabus} className="card-editorial p-6 bg-white space-y-4">
        <h2 className="font-serif-display text-lg font-bold text-[#00243D]">
          Create / Update &amp; Publish Syllabus
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            required
            value={syllabusForm.academicYearId}
            onChange={(e) => setSyllabusForm({ ...syllabusForm, academicYearId: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="">Select Academic Year</option>
            {(yearsData?.years || []).map((y) => (
              <option key={y.id} value={y.id}>
                {y.name}
              </option>
            ))}
          </select>

          <select
            required
            value={syllabusForm.classId}
            onChange={(e) =>
              setSyllabusForm({ ...syllabusForm, classId: e.target.value, subjectId: '' })
            }
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="">Select Class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            required
            value={syllabusForm.subjectId}
            onChange={(e) => setSyllabusForm({ ...syllabusForm, subjectId: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="">Select Subject</option>
            {(formClass?.subjects || []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <input
          required
          value={syllabusForm.title}
          onChange={(e) => setSyllabusForm({ ...syllabusForm, title: e.target.value })}
          placeholder="Syllabus Title (e.g. Class V English Syllabus 2026-27)"
          className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
        />
        <textarea
          rows={2}
          value={syllabusForm.overview}
          onChange={(e) => setSyllabusForm({ ...syllabusForm, overview: e.target.value })}
          placeholder="Syllabus Overview..."
          className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setSyllabusPdf(e.target.files?.[0] || null)}
            className="text-xs text-[#666666]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#03489F] text-white text-xs font-bold"
          >
            <Upload className="w-4 h-4" />
            <span>Save &amp; Publish Syllabus</span>
          </button>
        </div>
      </form>

      {/* Add Chapter to Syllabus */}
      <form onSubmit={handleAddChapter} className="card-editorial p-6 bg-white space-y-3">
        <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
          Add Chapter &amp; Topics to Existing Syllabus
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            required
            value={chapterInput.syllabusId}
            onChange={(e) => setChapterInput({ ...chapterInput, syllabusId: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="">Select Syllabus</option>
            {(syllabiData?.syllabi || []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.schoolClass.name} – {s.subject.name} ({s.academicYear.name})
              </option>
            ))}
          </select>
          <select
            value={chapterInput.termName}
            onChange={(e) => setChapterInput({ ...chapterInput, termName: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="Term 1">Term 1</option>
            <option value="Term 2">Term 2</option>
          </select>
          <input
            required
            value={chapterInput.title}
            onChange={(e) => setChapterInput({ ...chapterInput, title: e.target.value })}
            placeholder="Chapter Title"
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          />
        </div>
        <textarea
          rows={2}
          value={chapterInput.topicsText}
          onChange={(e) => setChapterInput({ ...chapterInput, topicsText: e.target.value })}
          placeholder="Topics (one per line)"
          className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
        />
        <button
          type="submit"
          className="px-5 py-2 rounded-full bg-[#03489F] text-white text-xs font-bold"
        >
          Add Chapter
        </button>
      </form>

      {/* Syllabus List */}
      <div className="card-editorial p-6 bg-white space-y-4">
        <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
          All Syllabus Records ({syllabiData?.syllabi?.length || 0})
        </h3>
        <div className="space-y-2">
          {(syllabiData?.syllabi || []).map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E6F0F8] text-xs"
            >
              <div>
                <div className="font-bold text-[#00243D]">{s.title}</div>
                <div className="text-[#666666]">
                  {s.schoolClass.name} • {s.subject.name} • {s.academicYear.name}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full font-bold ${
                    s.isPublished
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {s.isPublished ? 'Published' : 'Draft'}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/academics/syllabi/${s.id}/publish`, {
                      method: 'PATCH',
                      body: JSON.stringify({ isPublished: !s.isPublished }),
                    });
                    qc.invalidateQueries({ queryKey: ['admin-syllabi'] });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E6F0F8] text-[#03489F] font-bold"
                >
                  {s.isPublished ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <Globe className="w-3.5 h-3.5" />
                      <span>Publish</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
