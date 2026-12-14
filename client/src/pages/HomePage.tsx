import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  Users,
  Sparkles,
  Award,
  ShieldCheck,
  Calendar,
  Pin,
  Download,
  ChevronLeft,
  ChevronRight,
  Quote,
  X,
} from 'lucide-react';
import { apiFetch, assetUrl, SchoolClass, Notice, AcademicEvent, Achievement, GalleryAlbum } from '@/lib/api';

interface HomeData {
  settings: Record<string, string>;
  classes: SchoolClass[];
  notices: Notice[];
  events: AcademicEvent[];
  achievements: Achievement[];
  albums: GalleryAlbum[];
}

const FALLBACK_CLASSES: SchoolClass[] = [
  { id: '1', name: 'Nursery', slug: 'nursery', level: 'PRE_PRIMARY', displayOrder: 1, description: 'Joyful early childhood foundation focusing on motor skills, phonics, and social habits.' },
  { id: '2', name: 'LKG', slug: 'lkg', level: 'PRE_PRIMARY', displayOrder: 2, description: 'Interactive pre-primary learning building early literacy, numeracy, and curiosity.' },
  { id: '3', name: 'UKG', slug: 'ukg', level: 'PRE_PRIMARY', displayOrder: 3, description: 'School-readiness program strengthening reading, writing, and foundational values.' },
  { id: '4', name: 'Class I', slug: 'class-1', level: 'PRIMARY', displayOrder: 4, description: 'Structured primary education introducing languages, mathematics, and EVS.' },
  { id: '5', name: 'Class II', slug: 'class-2', level: 'PRIMARY', displayOrder: 5, description: 'Building fluency in reading, arithmetic reasoning, and creative expression.' },
  { id: '6', name: 'Class III', slug: 'class-3', level: 'PRIMARY', displayOrder: 6, description: 'Encouraging independent reading, problem solving, and classroom projects.' },
  { id: '7', name: 'Class IV', slug: 'class-4', level: 'PRIMARY', displayOrder: 7, description: 'Deepening conceptual understanding across languages, math, and social awareness.' },
  { id: '8', name: 'Class V', slug: 'class-5', level: 'PRIMARY', displayOrder: 8, description: 'Consolidating primary-stage competencies and preparing for middle school.' },
  { id: '9', name: 'Class VI', slug: 'class-6', level: 'MIDDLE', displayOrder: 9, description: 'Transition to middle school with dedicated Science and Social Studies.' },
  { id: '10', name: 'Class VII', slug: 'class-7', level: 'MIDDLE', displayOrder: 10, description: 'Expanding scientific inquiry, mathematical reasoning, and character growth.' },
  { id: '11', name: 'Class VIII', slug: 'class-8', level: 'MIDDLE', displayOrder: 11, description: 'Preparing students for secondary academics with strong conceptual clarity.' },
  { id: '12', name: 'Class IX', slug: 'class-9', level: 'SECONDARY', displayOrder: 12, description: 'Secondary-level academic rigour, critical thinking, and leadership.' },
  { id: '13', name: 'Class X', slug: 'class-10', level: 'SECONDARY', displayOrder: 13, description: 'Culminating secondary year focused on academic excellence and readiness.' },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: BookOpen,
    title: 'Quality Education',
    desc: 'Strong foundational academics structured around conceptual clarity, curiosity, and lifelong learning.',
  },
  {
    icon: HeartHandshake,
    title: 'Islamic Values & Moral Education',
    desc: 'Nurturing character, humility, and ethical conduct grounded in timeless Islamic teachings.',
  },
  {
    icon: Users,
    title: 'Experienced Teaching Faculty',
    desc: 'Dedicated educators who guide every child with patience, care, and personal attention.',
  },
  {
    icon: Sparkles,
    title: 'Activity-Based Learning',
    desc: 'Embracing the philosophy of "Learning by Doing" through interactive classroom activities.',
  },
  {
    icon: Award,
    title: 'Holistic Child Development',
    desc: 'Supporting physical, intellectual, aesthetic, emotional, spiritual, and social growth.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe & Caring Environment',
    desc: 'A welcoming second home where students feel secure, respected, and encouraged to thrive.',
  },
];

const LEVEL_LABELS: Record<string, string> = {
  PRE_PRIMARY: 'Pre-Primary',
  PRIMARY: 'Primary',
  MIDDLE: 'Middle School',
  SECONDARY: 'Secondary',
};

export function HomePage() {
  const [achievementIdx, setAchievementIdx] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption?: string } | null>(null);

  const { data } = useQuery({
    queryKey: ['public-home'],
    queryFn: () => apiFetch<HomeData>('/api/public/home'),
    retry: 1,
  });

  const settings = data?.settings || {};
  const classes = data?.classes?.length ? data.classes : FALLBACK_CLASSES;
  const notices = data?.notices || [];
  const events = data?.events || [];
  const achievements = data?.achievements || [];
  const albums = data?.albums || [];

  const galleryPhotos = albums.flatMap((a) =>
    a.images.map((img) => ({
      id: img.id,
      url: img.imageUrl,
      caption: img.caption || a.title,
      category: a.category,
    }))
  );

  return (
    <div>
      {/* B. Hero Section */}
      <section className="relative min-h-[560px] lg:min-h-[640px] flex items-center overflow-hidden bg-[#00243D]">
        <img
          src={assetUrl('/images/hero-campus.jpg')}
          alt="Mother Haleema (RA) Public School campus and students"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(0, 36, 61, 0.88) 0%, rgba(0, 36, 61, 0.68) 52%, rgba(0, 36, 61, 0.25) 100%)',
          }}
        />
        <div className="container-mhps relative z-10 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6 text-white">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-semibold uppercase tracking-widest text-[#F9B101]">
              Mother Haleema (RA) Public School • Dhanbad
            </span>
            <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.15] tracking-tight">
              {settings.hero_heading ||
                'Where Knowledge Meets Values, and Every Child Finds Their Potential.'}
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              {settings.hero_subheading ||
                'Welcome to Mother Haleema (RA) Public School – nurturing young minds through quality education, Islamic values, creativity and holistic development.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/admissions"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FAA011] hover:bg-[#F9B101] text-[#00243D] font-bold text-sm transition-colors shadow-lg"
              >
                <span>Explore Admissions</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 font-semibold text-sm backdrop-blur-sm transition-colors"
              >
                <span>Discover Our School</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* C. Welcome to Mother Haleema (RA) */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="container-mhps grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FAA011]">
                A Second Home for Young Learners
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#00243D] leading-snug">
                WELCOME TO MOTHER HALEEMA (RA) PUBLIC SCHOOL
              </h2>
            </div>
            <div className="space-y-4 text-[#666666] leading-relaxed text-[15px]">
              {(
                settings.welcome_message ||
                `A child's mind is one of Allah's most wondrous creations. Nurturing it and guiding its development is among the most sensitive and meaningful responsibilities.\n\nMother Haleema (RA) Public School offers a second home to children, where we strive to provide strong foundational education and opportunities for lifelong learning.\n\nOur aim is to support the physical, intellectual, aesthetic, emotional, spiritual and social development of every child through creative and modern education in an attractive, safe and caring environment.\n\nWe encourage meaningful interaction, collaboration and mutual support among students. Our teaching methodology embraces the philosophy of 'Learning by Doing'.\n\nOur curriculum is structured around the interests, abilities and developmental needs of students, with a strong emphasis on their all-round growth.`
              )
                .split('\n\n')
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </div>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-[#03489F] font-bold text-sm hover:text-[#00477A] group"
              >
                <span>Read More About Us</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-[20px] overflow-hidden shadow-xl">
              <img
                src={assetUrl('/images/students-learning.jpg')}
                alt="Students collaborating at Mother Haleema (RA) Public School"
                loading="lazy"
                className="w-full h-[420px] object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-[#E6F0F8]">
                <p className="text-xs font-bold uppercase tracking-wider text-[#03489F]">
                  Philosophy of Education
                </p>
                <p className="text-sm text-[#00243D] font-medium mt-0.5">
                  &ldquo;Learning by Doing&rdquo; — nurturing curiosity, moral strength, and
                  all-round growth from Nursery to Class X.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. Why Choose MHPS? */}
      <section className="py-20 bg-[#E6F0F8]/55">
        <div className="container-mhps">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#03489F]">
              Our Core Pillars
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#00243D]">
              Why Choose Mother Haleema (RA) Public School?
            </h2>
            <p className="text-[#666666] text-sm sm:text-base">
              A balanced educational approach combining modern academic rigour with moral and
              Islamic values.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card-editorial p-7 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#E6F0F8] text-[#03489F] flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#666666] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. Academic Classes (Nursery to Class X) */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="container-mhps">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FAA011]">
                Academics • Nursery to Class X
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#00243D]">
                Academic Classes &amp; Syllabus
              </h2>
              <p className="text-[#666666] text-sm sm:text-base">
                Explore class-wise curriculum structure, learning objectives, and downloadable
                syllabus resources.
              </p>
            </div>
            <Link
              to="/academics"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#03489F] text-[#03489F] text-sm font-semibold hover:bg-[#03489F] hover:text-white transition-colors self-start"
            >
              <span>All Academic Programs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {classes.map((cls) => (
              <div
                key={cls.id}
                className="card-editorial p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#E6F0F8] text-[#03489F] text-[11px] font-bold uppercase tracking-wider">
                      {LEVEL_LABELS[cls.level] || cls.level}
                    </span>
                  </div>
                  <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
                    {cls.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666666] leading-relaxed line-clamp-3">
                    {cls.description ||
                      `Structured curriculum and syllabus for ${cls.name} students.`}
                  </p>
                </div>
                <Link
                  to={`/academics/class/${cls.slug}`}
                  className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-[#E6F0F8]/70 hover:bg-[#03489F] text-[#03489F] hover:text-white text-xs font-bold transition-colors"
                >
                  <span>View Syllabus</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. Latest Notices & Upcoming Events */}
      <section className="py-20 bg-[#E6F0F8]/45">
        <div className="container-mhps grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Notices */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#03489F]">
                  Notice Board
                </span>
                <h2 className="font-serif-display text-3xl font-bold text-[#00243D] mt-1">
                  Latest Notices &amp; Announcements
                </h2>
              </div>
              <Link
                to="/student-corner#notices"
                className="text-sm font-bold text-[#03489F] hover:underline shrink-0"
              >
                View All Notices →
              </Link>
            </div>

            {notices.length === 0 ? (
              <div className="card-editorial p-8 text-center text-[#666666] text-sm">
                No notices published yet. Administrators can publish notices from the Admin
                Dashboard.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {notices.map((notice) => (
                  <div key={notice.id} className="card-editorial p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#E6F0F8] text-[#03489F] text-[11px] font-bold">
                          {notice.category?.name || 'Notice'}
                        </span>
                        <span className="text-xs text-[#666666] flex items-center gap-1">
                          {notice.isPinned && <Pin className="w-3 h-3 text-[#FAA011]" />}
                          {new Date(notice.publishedDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <h3 className="font-serif-display text-lg font-bold text-[#00243D] leading-snug">
                        {notice.title}
                      </h3>
                      <p className="text-xs text-[#0066B0] font-semibold">
                        Audience: {notice.audience}
                      </p>
                      <p className="text-sm text-[#666666] line-clamp-3">{notice.summary}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#E6F0F8]">
                      <Link
                        to="/student-corner#notices"
                        className="text-xs font-bold text-[#03489F] hover:underline"
                      >
                        Read Details
                      </Link>
                      {notice.attachmentUrl && (
                        <a
                          href={notice.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#FAA011] hover:text-[#00477A]"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Calendar Events */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#FAA011]">
                  Schedule
                </span>
                <h2 className="font-serif-display text-2xl font-bold text-[#00243D] mt-1">
                  Upcoming Events
                </h2>
              </div>
              <Link to="/calendar" className="text-xs font-bold text-[#03489F] hover:underline">
                Full Calendar →
              </Link>
            </div>

            <div className="card-editorial p-6 space-y-4">
              {events.length === 0 ? (
                <div className="text-sm text-[#666666] py-6 text-center space-y-2">
                  <Calendar className="w-8 h-8 text-[#03489F]/40 mx-auto" />
                  <p>
                    Upcoming school events, holidays, and exam dates will appear here once
                    published by the Academic Administrator.
                  </p>
                </div>
              ) : (
                events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start gap-3.5 pb-3.5 border-b border-[#E6F0F8] last:border-none last:pb-0"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#03489F] text-white flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] uppercase font-bold text-[#F9B101]">
                        {new Date(ev.startDate).toLocaleString('en-IN', { month: 'short' })}
                      </span>
                      <span className="text-base font-bold leading-none">
                        {new Date(ev.startDate).getDate()}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#00243D]">{ev.title}</h4>
                      <span className="text-[11px] font-semibold text-[#0066B0]">
                        {ev.category}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* G. From the Desk of the Chairman */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="container-mhps">
          <div className="card-editorial p-8 sm:p-12 bg-gradient-to-br from-white to-[#E6F0F8]/40">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-4 flex flex-col items-center text-center space-y-4">
                <div className="w-52 h-60 rounded-[20px] overflow-hidden bg-[#E6F0F8] border-2 border-[#03489F]/15 flex items-center justify-center shadow-md">
                  {settings.chairman_photo_url ? (
                    <img
                      src={settings.chairman_photo_url}
                      alt={settings.chairman_name || 'Chairman'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-6 text-center space-y-2">
                      <Users className="w-12 h-12 text-[#03489F]/40 mx-auto" />
                      <p className="text-xs text-[#666666] font-medium">
                        Chairman&apos;s Photograph Placeholder
                      </p>
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
                    {settings.chairman_name || 'Chairman, Mother Haleema (RA) Public School'}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#03489F]">
                    From the Desk of the Chairman
                  </p>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-5">
                <Quote className="w-10 h-10 text-[#FAA011]/40" />
                <div className="space-y-3 text-[#00243D]/85 text-[15px] leading-relaxed">
                  {(
                    settings.chairman_message ||
                    `To seek knowledge is a sacred duty. It is obligatory upon every male and female.\n\nThe first word revealed in the Holy Quran is 'Iqra' – meaning Read. Seek knowledge, educate yourselves and be educated.\n\nSurah Az-Zumar, Ayah 9 reminds us: 'Are those who know equal to those who do not know?'\n\nA child's mind is one of Allah's most wondrous creations. At Mother Haleema (RA) Public School, we believe in nurturing every child's intellectual, emotional, spiritual and social development.\n\nWe welcome your ward to our school and assure you of our sincere commitment to providing the best academic and Islamic education, covering both worlds, Insha Allah!`
                  )
                    .split('\n\n')
                    .slice(0, 4)
                    .map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                </div>
                <Link
                  to="/about#chairman"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#03489F] hover:text-[#00477A]"
                >
                  <span>Read Full Message</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. Our Toppers & Achievements */}
      <section className="py-20 bg-[#00243D] text-white">
        <div className="container-mhps">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
                Pride of MHPS
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold mt-1">
                Our Toppers &amp; Achievements
              </h2>
            </div>
            {achievements.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setAchievementIdx((i) => (i - 1 + achievements.length) % achievements.length)
                  }
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  aria-label="Previous achievement"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAchievementIdx((i) => (i + 1) % achievements.length)}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  aria-label="Next achievement"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {achievements.length === 0 ? (
            <div className="rounded-[20px] bg-white/5 border border-white/10 p-10 text-center space-y-3">
              <Award className="w-10 h-10 text-[#F9B101] mx-auto" />
              <p className="text-white/85 text-sm max-w-xl mx-auto">
                Verified student toppers and examination achievements will be showcased here once
                published by the School Administration through the CMS.
              </p>
              <Link
                to="/student-corner#achievements"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F9B101] hover:underline"
              >
                <span>Visit Achievements Section</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {achievements.slice(achievementIdx, achievementIdx + 3).map((ach) => (
                <div
                  key={ach.id}
                  className="rounded-[20px] bg-white/10 border border-white/15 p-6 flex items-center gap-4"
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/10 shrink-0 flex items-center justify-center">
                    {ach.photoUrl ? (
                      <img
                        src={ach.photoUrl}
                        alt={ach.studentName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Award className="w-8 h-8 text-[#F9B101]" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#F9B101]">
                      {ach.className} • {ach.academicYear}
                    </span>
                    <h3 className="font-serif-display text-lg font-bold">{ach.studentName}</h3>
                    <p className="text-xs text-white/80">{ach.title}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* I. School Life & Gallery */}
      <section className="py-20 bg-white">
        <div className="container-mhps">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#03489F]">
                Campus Moments
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#00243D] mt-1">
                School Life &amp; Gallery
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#03489F] hover:underline"
            >
              <span>Explore Full Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(galleryPhotos.length > 0
              ? galleryPhotos.slice(0, 6)
              : [
                  {
                    id: 'p1',
                    url: '/images/gallery/mhps-annual-day-stage.png',
                    caption: 'Annual Day Cultural Performance',
                    category: 'Annual Functions',
                  },
                  {
                    id: 'p2',
                    url: '/images/gallery/mhps-independence-day.jpg',
                    caption: 'Independence Day Felicitation',
                    category: 'Independence Day',
                  },
                  {
                    id: 'p3',
                    url: '/images/gallery/mhps-iit-visit.png',
                    caption: 'Educational Seminar & Exposure Visit',
                    category: 'School Events',
                  },
                  {
                    id: 'p4',
                    url: '/images/gallery/mhps-craft-activity.jpg',
                    caption: 'Creative Art & Craft Activity',
                    category: 'Classroom Activities',
                  },
                  {
                    id: 'p5',
                    url: '/images/gallery/mhps-assembly.jpg',
                    caption: 'Student Assembly & Interactive Session',
                    category: 'Classroom Activities',
                  },
                  {
                    id: 'p6',
                    url: '/images/gallery/mhps-podium-award.jpg',
                    caption: 'Podium Certificate Presentation',
                    category: 'School Events',
                  },
                ]
            ).map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxImage({ url: assetUrl(photo.url), caption: photo.caption })}
                className="group relative rounded-[20px] overflow-hidden shadow-md aspect-[4/3] text-left"
              >
                <img
                  src={assetUrl(photo.url)}
                  alt={photo.caption}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#00243D]/80 via-transparent to-transparent opacity-85" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-[#F9B101]">
                    {photo.category}
                  </span>
                  <p className="font-serif-display text-base font-semibold">{photo.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* J. Call to Action */}
      <section className="py-20 bg-[#E6F0F8]">
        <div className="container-mhps">
          <div className="rounded-[24px] bg-[#03489F] text-white p-10 sm:p-16 text-center space-y-6 shadow-xl">
            <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold max-w-3xl mx-auto leading-tight">
              Give Your Child the Foundation for a Brighter Tomorrow.
            </h2>
            <p className="text-white/85 max-w-2xl mx-auto text-sm sm:text-base">
              Join the Mother Haleema (RA) Public School family and take the first step towards a
              meaningful educational journey.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                to="/admissions#enquiry-form"
                className="px-8 py-3.5 rounded-full bg-[#FAA011] hover:bg-[#F9B101] text-[#00243D] font-bold text-sm transition-colors"
              >
                Enquire for Admission
              </Link>
              <Link
                to="/contact"
                className="px-8 py-3.5 rounded-full bg-white text-[#03489F] hover:bg-[#E6F0F8] font-bold text-sm transition-colors"
              >
                Contact School
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-4xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption || 'School photo'}
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            {lightboxImage.caption && (
              <p className="text-center text-white text-sm font-medium">{lightboxImage.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
