import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, ArrowRight, Calendar, FileCheck2 } from 'lucide-react';
import { apiFetch, SchoolClass } from '@/lib/api';
import { STATIC_CLASSES } from '@/lib/staticAcademics';

const STAGES = [
  { key: 'PRE_PRIMARY', title: 'Pre-Primary Wing', subtitle: 'Nursery, LKG & UKG' },
  { key: 'PRIMARY', title: 'Primary Wing', subtitle: 'Class I to Class V' },
  { key: 'MIDDLE', title: 'Middle School Wing', subtitle: 'Class VI to Class VIII' },
  { key: 'SECONDARY', title: 'Secondary Wing', subtitle: 'Class IX & Class X' },
];

export function AcademicsPage() {
  const { data } = useQuery({
    queryKey: ['public-classes'],
    queryFn: () => apiFetch<{ classes: SchoolClass[] }>('/api/public/classes'),
  });

  const { data: examPage } = useQuery({
    queryKey: ['page', 'examination-system'],
    queryFn: () =>
      apiFetch<{ page: { title: string; subtitle?: string; content: { body: string } } }>(
        '/api/public/pages/examination-system'
      ),
  });

  const classes = data?.classes?.length ? data.classes : STATIC_CLASSES;

  return (
    <div className="bg-white">
      <section className="bg-[#00243D] text-white py-16 lg:py-20">
        <div className="container-mhps space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
            Academics • Nursery to Class X
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold">
            Academics &amp; Curriculum
          </h1>
          <p className="text-white/80 max-w-2xl text-sm sm:text-base">
            Structured around the interests, abilities, and developmental needs of every student,
            combining modern education with moral and Islamic values.
          </p>
        </div>
      </section>

      <section id="classes" className="py-16 lg:py-20">
        <div className="container-mhps space-y-14">
          {STAGES.map((stage) => {
            const stageClasses = classes.filter((c) => c.level === stage.key);
            return (
              <div key={stage.key} className="space-y-6">
                <div className="border-b border-[#E6F0F8] pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#00243D]">
                      {stage.title}
                    </h2>
                    <p className="text-sm text-[#03489F] font-semibold">{stage.subtitle}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {stageClasses.map((cls) => (
                    <div key={cls.id} className="card-editorial p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="w-10 h-10 rounded-xl bg-[#E6F0F8] text-[#03489F] flex items-center justify-center">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
                          {cls.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                          {cls.description}
                        </p>
                      </div>
                      <Link
                        to={`/academics/class/${cls.slug}`}
                        className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#03489F] hover:bg-[#00477A] text-white text-xs font-bold transition-colors"
                      >
                        <span>Open Syllabus Page</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="examinations" className="py-16 bg-[#E6F0F8]/50">
        <div className="container-mhps grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="card-editorial p-8 space-y-3">
            <FileCheck2 className="w-8 h-8 text-[#03489F]" />
            <h2 className="font-serif-display text-2xl font-bold text-[#00243D]">
              {examPage?.page.title || 'Examination System'}
            </h2>
            <p className="text-sm text-[#666666] leading-relaxed">
              {examPage?.page.content?.body ||
                '[Pending School Verification] Official examination guidelines will be published here by the Academic Committee.'}
            </p>
          </div>

          <div className="card-editorial p-8 space-y-4">
            <Calendar className="w-8 h-8 text-[#FAA011]" />
            <h2 className="font-serif-display text-2xl font-bold text-[#00243D]">
              Academic Calendar &amp; Assignments
            </h2>
            <p className="text-sm text-[#666666]">
              View scheduled school events, holidays, PTM dates, and download class-wise
              assignments from the Student Corner.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/calendar"
                className="px-5 py-2.5 rounded-full bg-[#03489F] text-white text-xs font-bold hover:bg-[#00477A]"
              >
                Academic Calendar
              </Link>
              <Link
                to="/student-corner"
                className="px-5 py-2.5 rounded-full border border-[#03489F] text-[#03489F] text-xs font-bold hover:bg-white"
              >
                Student Corner
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
