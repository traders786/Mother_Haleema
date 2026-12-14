import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Download, Archive, Award, Bell, BookOpen } from 'lucide-react';
import { apiFetch, Notice, SchoolClass, Achievement } from '@/lib/api';

interface AssignmentItem {
  id: string;
  title: string;
  description?: string | null;
  assignmentType: string;
  uploadDate: string;
  submissionDate?: string | null;
  isArchived: boolean;
  historicalNote?: string | null;
  academicYear: { id: string; name: string };
  schoolClass: { id: string; name: string };
  section?: { id: string; name: string } | null;
  subject?: { id: string; name: string } | null;
  attachments: Array<{ id: string; fileName: string; fileUrl: string }>;
}

const ASSIGNMENT_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'DAILY_HOMEWORK', label: 'Daily Homework' },
  { value: 'HOLIDAY_HOMEWORK', label: 'Holiday Homework' },
  { value: 'SUMMER_VACATION', label: 'Summer Vacation Assignments' },
  { value: 'WINTER_VACATION', label: 'Winter Vacation Assignments' },
  { value: 'PROJECT_WORK', label: 'Project Work' },
  { value: 'WORKSHEET', label: 'Worksheets' },
  { value: 'STUDY_MATERIAL', label: 'Study Materials' },
];

export function StudentCornerPage() {
  const [noticeCategory, setNoticeCategory] = useState('');
  const [noticeSearch, setNoticeSearch] = useState('');
  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [selectedYearId, setSelectedYearId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [showArchived, setShowArchived] = useState<'false' | 'true' | ''>('');

  const { data: noticesData } = useQuery({
    queryKey: ['public-notices', noticeCategory, noticeSearch],
    queryFn: () =>
      apiFetch<{ items: Notice[]; categories: Array<{ id: string; name: string; slug: string }> }>(
        `/api/public/notices?categorySlug=${noticeCategory}&search=${encodeURIComponent(noticeSearch)}`
      ),
  });

  const { data: classesData } = useQuery({
    queryKey: ['public-classes'],
    queryFn: () => apiFetch<{ classes: SchoolClass[] }>('/api/public/classes'),
  });

  const { data: yearsData } = useQuery({
    queryKey: ['public-years'],
    queryFn: () =>
      apiFetch<{ years: Array<{ id: string; name: string; isCurrent: boolean; isArchived: boolean }> }>(
        '/api/public/academic-years'
      ),
  });

  const { data: assignmentsData } = useQuery({
    queryKey: [
      'public-assignments',
      selectedYearId,
      selectedClassId,
      selectedType,
      showArchived,
      assignmentSearch,
    ],
    queryFn: () => {
      const params = new URLSearchParams();
      if (selectedYearId) params.set('academicYearId', selectedYearId);
      if (selectedClassId) params.set('classId', selectedClassId);
      if (selectedType) params.set('assignmentType', selectedType);
      if (showArchived) params.set('archived', showArchived);
      if (assignmentSearch) params.set('search', assignmentSearch);
      return apiFetch<{ items: AssignmentItem[]; total: number }>(
        `/api/public/assignments?${params.toString()}`
      );
    },
  });

  const { data: achievementsData } = useQuery({
    queryKey: ['public-achievements'],
    queryFn: () => apiFetch<{ items: Achievement[] }>('/api/public/achievements'),
  });

  return (
    <div className="bg-white">
      <section className="bg-[#00243D] text-white py-16 lg:py-20">
        <div className="container-mhps space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
            Student Corner
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold">
            Notices, Assignments &amp; Study Resources
          </h1>
          <p className="text-white/80 max-w-2xl text-sm sm:text-base">
            Access latest school announcements, downloadable worksheets, holiday homework, and
            archived historical records.
          </p>
        </div>
      </section>

      {/* Notices & Announcements */}
      <section id="notices" className="py-16 bg-[#E6F0F8]/35">
        <div className="container-mhps space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#03489F] text-xs font-bold uppercase tracking-wider">
                <Bell className="w-4 h-4" />
                <span>Notice Board</span>
              </div>
              <h2 className="font-serif-display text-3xl font-bold text-[#00243D] mt-1">
                Notices &amp; Announcements
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={noticeSearch}
                  onChange={(e) => setNoticeSearch(e.target.value)}
                  placeholder="Search notices..."
                  className="pl-9 pr-4 py-2 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#03489F]"
                />
              </div>
              <select
                value={noticeCategory}
                onChange={(e) => setNoticeCategory(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-sm"
              >
                <option value="">All Categories</option>
                {(noticesData?.categories || []).map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(noticesData?.items || []).map((n) => (
              <div key={n.id} className="card-editorial p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#E6F0F8] text-[#03489F] text-[11px] font-bold">
                      {n.category?.name}
                    </span>
                    <span className="text-xs text-[#666666]">
                      {new Date(n.publishedDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h3 className="font-serif-display text-lg font-bold text-[#00243D]">{n.title}</h3>
                  <p className="text-xs font-semibold text-[#0066B0]">{n.audience}</p>
                  <p className="text-sm text-[#666666]">{n.summary}</p>
                </div>
                {n.attachmentUrl && (
                  <a
                    href={n.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#03489F] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Attachment</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Searchable Assignment & Study Material Library */}
      <section id="assignments" className="py-16 lg:py-20">
        <div className="container-mhps space-y-8">
          <div>
            <div className="flex items-center gap-2 text-[#FAA011] text-xs font-bold uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>Assignments &amp; Worksheets</span>
            </div>
            <h2 className="font-serif-display text-3xl font-bold text-[#00243D] mt-1">
              Assignment &amp; Study Material Library
            </h2>
            <p className="text-sm text-[#666666] mt-1">
              Filter by academic year, class, or assignment type. Historical 2023–24 records are
              clearly marked as archived.
            </p>
          </div>

          {/* Filters */}
          <div className="card-editorial p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              value={assignmentSearch}
              onChange={(e) => setAssignmentSearch(e.target.value)}
              placeholder="Search title..."
              className="px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
            />
            <select
              value={selectedYearId}
              onChange={(e) => setSelectedYearId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
            >
              <option value="">All Academic Years</option>
              {(yearsData?.years || []).map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name} {y.isArchived ? '(Archived)' : '(Current)'}
                </option>
              ))}
            </select>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
            >
              <option value="">All Classes</option>
              {(classesData?.classes || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
            >
              {ASSIGNMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <select
              value={showArchived}
              onChange={(e) => setShowArchived(e.target.value as 'false' | 'true' | '')}
              className="px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
            >
              <option value="">Current &amp; Archived</option>
              <option value="false">Current Session Only</option>
              <option value="true">Archived (2023–24) Only</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(assignmentsData?.items || []).map((item) => (
              <div key={item.id} className="card-editorial p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#E6F0F8] text-[#03489F] text-[11px] font-bold">
                      {item.schoolClass.name}
                      {item.section ? ` (${item.section.name})` : ''}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-gray-100 text-[#00243D] text-[11px] font-semibold">
                      {item.academicYear.name}
                    </span>
                    {item.isArchived && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAA011]/20 text-[#00243D] text-[11px] font-bold">
                        <Archive className="w-3 h-3" />
                        <span>Archived Historical</span>
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-[#666666]">{item.description}</p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#E6F0F8] flex items-center justify-between">
                  <span className="text-xs text-[#666666]">
                    Uploaded: {new Date(item.uploadDate).toLocaleDateString('en-IN')}
                  </span>
                  {item.attachments.length > 0 ? (
                    <a
                      href={item.attachments[0].fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#03489F] text-white text-xs font-bold hover:bg-[#00477A]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </a>
                  ) : (
                    <span className="text-[11px] italic text-[#666666]">
                      PDF pending upload by school
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section id="achievements" className="py-16 bg-[#E6F0F8]/40">
        <div className="container-mhps space-y-6">
          <div className="flex items-center gap-2 text-[#03489F] text-xs font-bold uppercase tracking-wider">
            <Award className="w-4 h-4" />
            <span>Results &amp; Achievements</span>
          </div>
          <h2 className="font-serif-display text-3xl font-bold text-[#00243D]">
            Student Achievements &amp; Toppers
          </h2>
          {!achievementsData?.items?.length ? (
            <div className="card-editorial p-8 text-sm text-[#666666]">
              Verified student achievements and toppers will appear here once published by the
              School Administration.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {achievementsData.items.map((ach) => (
                <div key={ach.id} className="card-editorial p-6 space-y-3">
                  <span className="text-xs font-bold text-[#03489F]">
                    {ach.className} • {ach.academicYear}
                  </span>
                  <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
                    {ach.studentName}
                  </h3>
                  <p className="text-sm text-[#666666]">{ach.title}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
