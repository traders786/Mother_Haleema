import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Quote, Users, Building2, BookOpen, Eye, Target } from 'lucide-react';
import { apiFetch, assetUrl } from '@/lib/api';

export function AboutPage() {
  const { data: settingsData } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiFetch<{ settings: Record<string, string> }>('/api/public/settings'),
  });

  const { data: facultyPage } = useQuery({
    queryKey: ['page', 'faculty'],
    queryFn: () => apiFetch<{ page: { title: string; subtitle?: string; content: { body: string } } }>('/api/public/pages/faculty'),
  });

  const { data: infraPage } = useQuery({
    queryKey: ['page', 'infrastructure'],
    queryFn: () => apiFetch<{ page: { title: string; subtitle?: string; content: { body: string } } }>('/api/public/pages/infrastructure'),
  });

  const { data: philosophyPage } = useQuery({
    queryKey: ['page', 'teaching-philosophy'],
    queryFn: () => apiFetch<{ page: { title: string; subtitle?: string; content: { body: string } } }>('/api/public/pages/teaching-philosophy'),
  });

  const settings = settingsData?.settings || {};
  let missionPoints: string[] = [
    'Provide quality education.',
    'Build strong academic foundations.',
    'Encourage curiosity and independent thinking.',
    'Promote Islamic and moral values.',
    'Develop communication and leadership skills.',
    'Encourage creativity and physical development.',
    'Create a supportive and inclusive learning environment.',
  ];
  try {
    if (settings.mission_points) {
      missionPoints = JSON.parse(settings.mission_points);
    }
  } catch {
    // keep default
  }

  return (
    <div className="bg-white">
      {/* Page Header */}
      <section className="bg-[#00243D] text-white py-16 lg:py-20">
        <div className="container-mhps space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
            About Our Institution
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold">
            Mother Haleema (RA) Public School
          </h1>
          <p className="text-white/80 max-w-2xl text-sm sm:text-base">
            Azad Nagar, Bhuli Road, Dhanbad, Jharkhand – 828104 • Nurturing young minds from
            Nursery to Class X.
          </p>
        </div>
      </section>

      {/* Overview */}
      <section id="overview" className="py-16 lg:py-20">
        <div className="container-mhps grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif-display text-3xl font-bold text-[#00243D]">
              School Overview
            </h2>
            <div className="space-y-4 text-[#666666] leading-relaxed text-[15px]">
              {(
                settings.welcome_message ||
                `A child's mind is one of Allah's most wondrous creations. Nurturing it and guiding its development is among the most sensitive and meaningful responsibilities.\n\nMother Haleema (RA) Public School offers a second home to children, where we strive to provide strong foundational education and opportunities for lifelong learning.\n\nOur aim is to support the physical, intellectual, aesthetic, emotional, spiritual and social development of every child through creative and modern education in an attractive, safe and caring environment.`
              )
                .split('\n\n')
                .map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src={assetUrl('/images/school-library.jpg')}
              alt="Mother Haleema (RA) Public School Library"
              className="rounded-[20px] shadow-lg w-full h-80 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section id="vision-mission" className="py-16 bg-[#E6F0F8]/50">
        <div className="container-mhps grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card-editorial p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#03489F] text-white flex items-center justify-center">
              <Eye className="w-6 h-6 text-[#F9B101]" />
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#00243D]">Our Vision</h2>
            <p className="text-[#666666] leading-relaxed text-[15px]">
              {settings.vision_statement ||
                'To nurture knowledgeable, confident, responsible and compassionate individuals who contribute positively to society while remaining grounded in strong moral and Islamic values.'}
            </p>
          </div>

          <div className="card-editorial p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#03489F] text-white flex items-center justify-center">
              <Target className="w-6 h-6 text-[#F9B101]" />
            </div>
            <h2 className="font-serif-display text-2xl font-bold text-[#00243D]">Our Mission</h2>
            <ul className="space-y-2.5">
              {missionPoints.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#666666]">
                  <CheckCircle2 className="w-4 h-4 text-[#03489F] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Chairman's Message */}
      <section id="chairman" className="py-16 lg:py-20">
        <div className="container-mhps">
          <div className="card-editorial p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 text-center space-y-3">
              <div className="w-48 h-56 mx-auto rounded-[20px] bg-[#E6F0F8] overflow-hidden flex items-center justify-center border border-[#03489F]/15">
                {settings.chairman_photo_url ? (
                  <img
                    src={settings.chairman_photo_url}
                    alt={settings.chairman_name || 'Chairman'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Users className="w-12 h-12 text-[#03489F]/40" />
                )}
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
                {settings.chairman_name || 'Chairman, Mother Haleema (RA) Public School'}
              </h3>
              <span className="text-xs font-bold uppercase tracking-wider text-[#03489F]">
                Chairman&apos;s Message
              </span>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <Quote className="w-8 h-8 text-[#FAA011]/50" />
              {(
                settings.chairman_message ||
                `To seek knowledge is a sacred duty. It is obligatory upon every male and female.\n\nThe first word revealed in the Holy Quran is 'Iqra' – meaning Read. Seek knowledge, educate yourselves and be educated.`
              )
                .split('\n\n')
                .map((p, idx) => (
                  <p key={idx} className="text-[#666666] leading-relaxed text-[15px]">
                    {p}
                  </p>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Principal's Message */}
      <section id="principal" className="py-16 bg-[#E6F0F8]/35">
        <div className="container-mhps">
          <div className="card-editorial p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 text-center space-y-3">
              <div className="w-48 h-56 mx-auto rounded-[20px] bg-[#E6F0F8] overflow-hidden flex items-center justify-center border border-[#03489F]/15">
                {settings.principal_photo_url ? (
                  <img
                    src={settings.principal_photo_url}
                    alt={settings.principal_name || 'Principal'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Users className="w-12 h-12 text-[#03489F]/40" />
                )}
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
                {settings.principal_name || 'Principal, Mother Haleema (RA) Public School'}
              </h3>
              <span className="text-xs font-bold uppercase tracking-wider text-[#03489F]">
                Principal&apos;s Message
              </span>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <Quote className="w-8 h-8 text-[#FAA011]/50" />
              <p className="text-[#666666] leading-relaxed text-[15px] whitespace-pre-line">
                {settings.principal_message ||
                  '[Pending School Verification] The Principal’s official message can be updated from the Admin Dashboard.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Teaching Philosophy, Faculty & Infrastructure */}
      <section className="py-16 lg:py-20">
        <div className="container-mhps grid grid-cols-1 md:grid-cols-3 gap-6">
          <div id="philosophy" className="card-editorial p-7 space-y-3">
            <BookOpen className="w-8 h-8 text-[#03489F]" />
            <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
              {philosophyPage?.page.title || 'Our Teaching Philosophy'}
            </h3>
            <p className="text-sm text-[#666666] leading-relaxed">
              {philosophyPage?.page.content?.body ||
                'Our teaching methodology embraces the philosophy of "Learning by Doing", encouraging meaningful interaction, collaboration, and all-round growth.'}
            </p>
          </div>

          <div id="faculty" className="card-editorial p-7 space-y-3">
            <Users className="w-8 h-8 text-[#03489F]" />
            <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
              {facultyPage?.page.title || 'Our Faculty'}
            </h3>
            <p className="text-sm text-[#666666] leading-relaxed">
              {facultyPage?.page.content?.body ||
                '[Pending School Verification] Verified faculty details will be published here by the School Administration.'}
            </p>
          </div>

          <div id="infrastructure" className="card-editorial p-7 space-y-3">
            <Building2 className="w-8 h-8 text-[#03489F]" />
            <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
              {infraPage?.page.title || 'School Infrastructure'}
            </h3>
            <p className="text-sm text-[#666666] leading-relaxed">
              {infraPage?.page.content?.body ||
                '[Pending School Verification] Verified details of classrooms, library, and campus facilities will be published here by the School Administration.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
