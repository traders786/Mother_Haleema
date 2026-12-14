import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, ChevronDown, Download, FileText, Info } from 'lucide-react';
import { apiFetch, assetUrl, SchoolClass } from '@/lib/api';
import {
  STATIC_CLASSES,
  STATIC_ACADEMIC_YEARS,
  getStaticSyllabusForSlug,
} from '@/lib/staticAcademics';

interface SyllabusDetail {
  schoolClass: SchoolClass & {
    subjects: Array<{ id: string; name: string; description?: string | null }>;
  };
  academicYear: { id: string; name: string; isCurrent: boolean } | null;
  syllabi: Array<{
    id: string;
    title: string;
    overview?: string | null;
    learningOutcomes?: string | null;
    referenceMaterials?: string | null;
    pdfUrl?: string | null;
    pdfFileName?: string | null;
    subject: { id: string; name: string };
    terms: Array<{
      id: string;
      name: string;
      chapters: Array<{
        id: string;
        unitName?: string | null;
        title: string;
        description?: string | null;
        topics: Array<{ id: string; title: string; objectives?: string | null }>;
      }>;
    }>;
  }>;
  assignments: Array<{
    id: string;
    title: string;
    assignmentType: string;
    uploadDate: string;
    attachments: Array<{ id: string; fileName: string; fileUrl: string }>;
  }>;
}

export function ClassSyllabusPage() {
  const { slug = 'nursery' } = useParams();
  const navigate = useNavigate();
  const [selectedYearId, setSelectedYearId] = useState<string>('');
  const [expandedSyllabus, setExpandedSyllabus] = useState<string | null>(null);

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

  const { data: apiDetail, isLoading } = useQuery({
    queryKey: ['class-syllabus', slug, selectedYearId],
    queryFn: () =>
      apiFetch<SyllabusDetail>(
        `/api/public/classes/${slug}/syllabus${selectedYearId ? `?academicYearId=${selectedYearId}` : ''}`
      ),
    retry: 1,
  });

  const classes = classesData?.classes?.length ? classesData.classes : STATIC_CLASSES;
  const years = yearsData?.years?.length ? yearsData.years : STATIC_ACADEMIC_YEARS;
  const data = apiDetail || (!isLoading ? getStaticSyllabusForSlug(slug) : undefined);

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#00243D] text-white py-12 lg:py-16">
        <div className="container-mhps flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
              Class-Wise Academic Syllabus
            </span>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-bold">
              {data?.schoolClass?.name || 'Class Syllabus'}
            </h1>
            <p className="text-white/80 text-sm max-w-2xl">
              {data?.schoolClass?.description ||
                'Explore subject-wise syllabus, chapters, learning outcomes, and downloadable PDFs.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs text-white/75 font-semibold">Academic Year:</label>
            <select
              value={selectedYearId || data?.academicYear?.id || ''}
              onChange={(e) => setSelectedYearId(e.target.value)}
              className="px-4 py-2 rounded-xl bg-white text-[#00243D] text-sm font-semibold focus:outline-none"
            >
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name} {y.isCurrent ? '(Current)' : y.isArchived ? '(Archived)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-mhps grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Sidebar Navigation */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="card-editorial p-4 sticky top-28 space-y-1">
              <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#03489F]">
                Select Class
              </div>
              {classes.map((cls) => (
                <Link
                  key={cls.id}
                  to={`/academics/class/${cls.slug}`}
                  className={`block px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    cls.slug === slug
                      ? 'bg-[#03489F] text-white'
                      : 'text-[#00243D] hover:bg-[#E6F0F8]'
                  }`}
                >
                  {cls.name}
                </Link>
              ))}
            </div>
          </aside>

          {/* Mobile Class Selector */}
          <div className="lg:hidden">
            <label className="block text-xs font-bold text-[#00243D] mb-1.5">
              Switch Class:
            </label>
            <select
              value={slug}
              onChange={(e) => navigate(`/academics/class/${e.target.value}`)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm font-semibold text-[#00243D]"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.slug}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-8">
            {/* Subject List Overview */}
            <div className="card-editorial p-6 space-y-3">
              <h2 className="font-serif-display text-xl font-bold text-[#00243D]">
                Subjects Offered (Editable Curriculum Structure)
              </h2>
              <p className="text-xs text-[#666666]">
                Note: The subject list below is an illustrative starting structure and can be
                customized by the Academic Administrator in the Admin Dashboard.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {(data?.schoolClass?.subjects || []).map((sub) => (
                  <span
                    key={sub.id}
                    className="px-3.5 py-1.5 rounded-full bg-[#E6F0F8] text-[#03489F] text-xs font-bold"
                  >
                    {sub.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Published Syllabi */}
            <div className="space-y-4">
              <h2 className="font-serif-display text-2xl font-bold text-[#00243D]">
                Published Syllabus ({data?.academicYear?.name || 'Current Session'})
              </h2>

              {isLoading ? (
                <div className="card-editorial p-8 text-center text-sm text-[#666666]">
                  Loading syllabus...
                </div>
              ) : !data?.syllabi?.length ? (
                <div className="card-editorial p-8 bg-[#E6F0F8]/35 space-y-2">
                  <div className="flex items-center gap-2 text-[#03489F] font-bold text-sm">
                    <Info className="w-4 h-4" />
                    <span>Official Syllabus Pending Publication</span>
                  </div>
                  <p className="text-sm text-[#666666]">
                    The official chapter-wise syllabus for{' '}
                    <strong>{data?.schoolClass?.name}</strong> ({data?.academicYear?.name}) is
                    currently in draft/verification and has not yet been published by the
                    Academic Administrator.
                  </p>
                </div>
              ) : (
                data.syllabi.map((syl) => {
                  const isOpen = expandedSyllabus === syl.id || data.syllabi.length === 1;
                  return (
                    <div key={syl.id} className="card-editorial overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedSyllabus(isOpen ? null : syl.id)}
                        className="w-full p-6 flex items-center justify-between gap-4 text-left hover:bg-[#E6F0F8]/25 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#03489F] text-white flex items-center justify-center shrink-0">
                            <BookOpen className="w-5 h-5 text-[#F9B101]" />
                          </div>
                          <div>
                            <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
                              {syl.subject.name}
                            </h3>
                            <p className="text-xs text-[#666666]">{syl.title}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {syl.pdfUrl && (
                            <a
                              href={assetUrl(syl.pdfUrl)}
                              download={syl.pdfFileName || undefined}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAA011] text-[#00243D] text-xs font-bold hover:bg-[#F9B101]"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download PDF</span>
                            </a>
                          )}
                          <ChevronDown
                            className={`w-5 h-5 text-[#03489F] transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-6 pb-6 pt-2 border-t border-[#E6F0F8] space-y-5">
                          {syl.overview && (
                            <p className="text-sm text-[#666666]">{syl.overview}</p>
                          )}
                          {syl.learningOutcomes && (
                            <div className="p-4 rounded-xl bg-[#E6F0F8]/50 text-xs text-[#00243D]">
                              <strong>Learning Objectives:</strong> {syl.learningOutcomes}
                            </div>
                          )}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {syl.terms.map((term) => (
                              <div key={term.id} className="space-y-3">
                                <h4 className="font-bold text-sm text-[#03489F] uppercase tracking-wider">
                                  {term.name}
                                </h4>
                                {term.chapters.length === 0 ? (
                                  <p className="text-xs text-[#666666]">No chapters added yet.</p>
                                ) : (
                                  <ul className="space-y-2.5">
                                    {term.chapters.map((ch) => (
                                      <li
                                        key={ch.id}
                                        className="p-3.5 rounded-xl border border-[#E6F0F8] bg-white space-y-1.5"
                                      >
                                        <div className="text-sm font-bold text-[#00243D]">
                                          {ch.unitName ? `${ch.unitName}: ` : ''}
                                          {ch.title}
                                        </div>
                                        {ch.topics.length > 0 && (
                                          <ul className="list-disc pl-4 text-xs text-[#666666] space-y-0.5">
                                            {ch.topics.map((t) => (
                                              <li key={t.id}>{t.title}</li>
                                            ))}
                                          </ul>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Related Assignments */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-2xl font-bold text-[#00243D]">
                  Related Assignments &amp; Worksheets
                </h2>
                <Link
                  to="/student-corner#assignments"
                  className="text-xs font-bold text-[#03489F] hover:underline"
                >
                  All Assignments →
                </Link>
              </div>
              {!data?.assignments?.length ? (
                <div className="card-editorial p-6 text-sm text-[#666666]">
                  No assignments posted for this class and academic year yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.assignments.map((a) => (
                    <div key={a.id} className="card-editorial p-5 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-[#03489F] uppercase">
                          {a.assignmentType.replace(/_/g, ' ')}
                        </span>
                        <h4 className="font-bold text-sm text-[#00243D]">{a.title}</h4>
                      </div>
                      {a.attachments[0] && (
                        <a
                          href={a.attachments[0].fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-xl bg-[#E6F0F8] text-[#03489F] hover:bg-[#03489F] hover:text-white"
                          title="Download Attachment"
                        >
                          <FileText className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
