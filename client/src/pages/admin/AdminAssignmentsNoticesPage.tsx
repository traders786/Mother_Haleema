import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, Trash2, Archive, Bell, Calendar, FileText } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function AdminAssignmentsPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignmentType: 'DAILY_HOMEWORK',
    academicYearId: '',
    classId: '',
    submissionDate: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const { data: yearsData } = useQuery({
    queryKey: ['admin-years'],
    queryFn: () => apiFetch<{ years: Array<{ id: string; name: string }> }>('/api/admin/academics/academic-years'),
  });

  const { data: classesData } = useQuery({
    queryKey: ['admin-classes'],
    queryFn: () => apiFetch<{ classes: Array<{ id: string; name: string }> }>('/api/admin/academics/classes'),
  });

  const { data: assignmentsData } = useQuery({
    queryKey: ['admin-assignments'],
    queryFn: () =>
      apiFetch<{
        items: Array<{
          id: string;
          title: string;
          assignmentType: string;
          isArchived: boolean;
          academicYear: { name: string };
          schoolClass: { name: string };
          attachments: Array<{ fileUrl: string; fileName: string }>;
        }>;
      }>('/api/admin/academics/assignments'),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
    if (file) fd.append('file', file);
    await apiFetch('/api/admin/academics/assignments', { method: 'POST', body: fd });
    setForm({ ...form, title: '', description: '' });
    setFile(null);
    qc.invalidateQueries({ queryKey: ['admin-assignments'] });
    setMsg('Assignment uploaded & published.');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">
          Assignments, Worksheets &amp; Study Materials
        </h1>
        <p className="text-sm text-[#666666]">
          Upload homework, holiday assignments, worksheets, and study materials for students.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card-editorial p-6 bg-white space-y-4">
        <div className="flex items-center gap-2 font-serif-display text-lg font-bold text-[#00243D]">
          <FileText className="w-5 h-5 text-[#03489F]" />
          <span>Upload New Assignment / Study Material</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            required
            value={form.academicYearId}
            onChange={(e) => setForm({ ...form, academicYearId: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="">Academic Year</option>
            {(yearsData?.years || []).map((y) => (
              <option key={y.id} value={y.id}>
                {y.name}
              </option>
            ))}
          </select>

          <select
            required
            value={form.classId}
            onChange={(e) => setForm({ ...form, classId: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="">Select Class</option>
            {(classesData?.classes || []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={form.assignmentType}
            onChange={(e) => setForm({ ...form, assignmentType: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
          >
            <option value="DAILY_HOMEWORK">Daily Homework</option>
            <option value="HOLIDAY_HOMEWORK">Holiday Homework</option>
            <option value="SUMMER_VACATION">Summer Vacation Assignment</option>
            <option value="WINTER_VACATION">Winter Vacation Assignment</option>
            <option value="PROJECT_WORK">Project Work</option>
            <option value="WORKSHEET">Worksheet</option>
            <option value="STUDY_MATERIAL">Study Material</option>
          </select>
        </div>

        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Assignment Title"
          className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="file"
            accept="application/pdf,image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-xs text-[#666666]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#03489F] text-white text-xs font-bold"
          >
            <Upload className="w-4 h-4" />
            <span>Upload &amp; Publish</span>
          </button>
        </div>
      </form>

      <div className="card-editorial p-6 bg-white space-y-3">
        <h2 className="font-serif-display text-lg font-bold text-[#00243D]">
          All Assignments ({assignmentsData?.items?.length || 0})
        </h2>
        <div className="space-y-2">
          {(assignmentsData?.items || []).map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-[#E6F0F8] text-xs"
            >
              <div>
                <div className="font-bold text-[#00243D]">{a.title}</div>
                <div className="text-[#666666]">
                  {a.schoolClass.name} • {a.academicYear.name} •{' '}
                  {a.assignmentType.replace(/_/g, ' ')}
                  {a.isArchived ? ' • [Archived]' : ''}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/academics/assignments/${a.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ isArchived: !a.isArchived }),
                    });
                    qc.invalidateQueries({ queryKey: ['admin-assignments'] });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E6F0F8] text-[#03489F] font-semibold"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{a.isArchived ? 'Unarchive' : 'Archive'}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('Delete this assignment?')) {
                      await apiFetch(`/api/admin/academics/assignments/${a.id}`, {
                        method: 'DELETE',
                      });
                      qc.invalidateQueries({ queryKey: ['admin-assignments'] });
                    }
                  }}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminNoticesCalendarPage() {
  const qc = useQueryClient();
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    summary: '',
    audience: 'All Students & Parents',
    categoryId: '',
    isPinned: false,
  });
  const [noticeFile, setNoticeFile] = useState<File | null>(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'EVENT',
    startDate: '',
    description: '',
  });
  const [msg, setMsg] = useState<string | null>(null);

  const { data: noticesData } = useQuery({
    queryKey: ['admin-notices'],
    queryFn: () =>
      apiFetch<{
        items: Array<{
          id: string;
          title: string;
          isArchived: boolean;
          publishedDate: string;
          category: { name: string };
        }>;
        categories: Array<{ id: string; name: string }>;
      }>('/api/admin/notices'),
  });

  const { data: eventsData } = useQuery({
    queryKey: ['admin-calendar'],
    queryFn: () =>
      apiFetch<{
        events: Array<{ id: string; title: string; category: string; startDate: string }>;
      }>('/api/admin/calendar'),
  });

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', noticeForm.title);
    fd.append('summary', noticeForm.summary);
    fd.append('audience', noticeForm.audience);
    fd.append('categoryId', noticeForm.categoryId || noticesData?.categories[0]?.id || '');
    fd.append('isPinned', String(noticeForm.isPinned));
    if (noticeFile) fd.append('attachment', noticeFile);
    await apiFetch('/api/admin/notices', { method: 'POST', body: fd });
    setNoticeForm({ ...noticeForm, title: '', summary: '' });
    setNoticeFile(null);
    qc.invalidateQueries({ queryKey: ['admin-notices'] });
    setMsg('Notice published.');
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/calendar', {
      method: 'POST',
      body: JSON.stringify(eventForm),
    });
    setEventForm({ title: '', category: 'EVENT', startDate: '', description: '' });
    qc.invalidateQueries({ queryKey: ['admin-calendar'] });
    setMsg('Calendar event added.');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-display text-2xl font-bold text-[#00243D]">
          Notices &amp; Academic Calendar
        </h1>
        <p className="text-sm text-[#666666]">
          Publish official school notices and manage academic calendar events.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Publish Notice */}
        <form onSubmit={handleCreateNotice} className="card-editorial p-6 bg-white space-y-3">
          <div className="flex items-center gap-2 font-serif-display text-lg font-bold text-[#00243D]">
            <Bell className="w-5 h-5 text-[#03489F]" />
            <span>Publish Notice</span>
          </div>
          <input
            required
            value={noticeForm.title}
            onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
            placeholder="Notice Title"
            className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={noticeForm.categoryId || noticesData?.categories[0]?.id || ''}
              onChange={(e) => setNoticeForm({ ...noticeForm, categoryId: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
            >
              {(noticesData?.categories || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              value={noticeForm.audience}
              onChange={(e) => setNoticeForm({ ...noticeForm, audience: e.target.value })}
              placeholder="Audience (e.g. Class I - X)"
              className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
            />
          </div>
          <textarea
            required
            rows={3}
            value={noticeForm.summary}
            onChange={(e) => setNoticeForm({ ...noticeForm, summary: e.target.value })}
            placeholder="Short summary..."
            className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <div className="flex items-center justify-between">
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={(e) => setNoticeFile(e.target.files?.[0] || null)}
              className="text-xs"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#03489F] text-white text-xs font-bold"
            >
              Publish Notice
            </button>
          </div>
        </form>

        {/* Add Calendar Event */}
        <form onSubmit={handleCreateEvent} className="card-editorial p-6 bg-white space-y-3">
          <div className="flex items-center gap-2 font-serif-display text-lg font-bold text-[#00243D]">
            <Calendar className="w-5 h-5 text-[#FAA011]" />
            <span>Add Academic Calendar Event</span>
          </div>
          <input
            required
            value={eventForm.title}
            onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
            placeholder="Event Title"
            className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={eventForm.category}
              onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
            >
              <option value="EVENT">School Event</option>
              <option value="HOLIDAY">Holiday</option>
              <option value="EXAMINATION">Examination</option>
              <option value="PTM">Parent-Teacher Meeting</option>
              <option value="ASSIGNMENT_DEADLINE">Assignment Deadline</option>
            </select>
            <input
              required
              type="date"
              value={eventForm.startDate}
              onChange={(e) => setEventForm({ ...eventForm, startDate: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-300 text-xs"
            />
          </div>
          <textarea
            rows={2}
            value={eventForm.description}
            onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
            placeholder="Event description..."
            className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-[#03489F] text-white text-xs font-bold"
          >
            Add Event
          </button>
        </form>
      </div>

      {/* Notices & Events Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-editorial p-6 bg-white space-y-3">
          <h3 className="font-serif-display text-lg font-bold text-[#00243D]">Published Notices</h3>
          {(noticesData?.items || []).map((n) => (
            <div key={n.id} className="flex items-center justify-between p-3 rounded-xl border border-[#E6F0F8] text-xs">
              <div>
                <div className="font-bold text-[#00243D]">{n.title}</div>
                <div className="text-[#666666]">
                  {n.category.name} • {new Date(n.publishedDate).toLocaleDateString('en-IN')}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (confirm('Delete this notice?')) {
                    await apiFetch(`/api/admin/notices/${n.id}`, { method: 'DELETE' });
                    qc.invalidateQueries({ queryKey: ['admin-notices'] });
                  }
                }}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="card-editorial p-6 bg-white space-y-3">
          <h3 className="font-serif-display text-lg font-bold text-[#00243D]">Calendar Events</h3>
          {(eventsData?.events || []).map((ev) => (
            <div key={ev.id} className="flex items-center justify-between p-3 rounded-xl border border-[#E6F0F8] text-xs">
              <div>
                <div className="font-bold text-[#00243D]">{ev.title}</div>
                <div className="text-[#666666]">
                  {ev.category} • {new Date(ev.startDate).toLocaleDateString('en-IN')}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (confirm('Delete this event?')) {
                    await apiFetch(`/api/admin/calendar/${ev.id}`, { method: 'DELETE' });
                    qc.invalidateQueries({ queryKey: ['admin-calendar'] });
                  }
                }}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
