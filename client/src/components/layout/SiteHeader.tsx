import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';

interface NavItem {
  label: string;
  to: string;
  children?: Array<{ label: string; to: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'HOME', to: '/' },
  {
    label: 'ABOUT US',
    to: '/about',
    children: [
      { label: 'Overview', to: '/about#overview' },
      { label: 'Our Vision & Mission', to: '/about#vision-mission' },
      { label: "Chairman's Message", to: '/about#chairman' },
      { label: "Principal's Message", to: '/about#principal' },
      { label: 'Our Faculty', to: '/about#faculty' },
      { label: 'Infrastructure', to: '/about#infrastructure' },
    ],
  },
  {
    label: 'ADMISSIONS',
    to: '/admissions',
    children: [
      { label: 'Admission Overview', to: '/admissions#overview' },
      { label: 'Admission Process', to: '/admissions#process' },
      { label: 'Eligibility Criteria', to: '/admissions#eligibility' },
      { label: 'Documents Required', to: '/admissions#documents' },
      { label: 'Online Admission Enquiry', to: '/admissions#enquiry-form' },
      { label: 'School Prospectus', to: '/admissions#prospectus' },
    ],
  },
  {
    label: 'ACADEMICS',
    to: '/academics',
    children: [
      { label: 'Academic Overview', to: '/academics' },
      { label: 'Classes & Curriculum', to: '/academics#classes' },
      { label: 'Class-wise Syllabus', to: '/academics/class/nursery' },
      { label: 'Academic Calendar', to: '/calendar' },
      { label: 'Examination System', to: '/academics#examinations' },
      { label: 'Assignments & Worksheets', to: '/student-corner#assignments' },
    ],
  },
  {
    label: 'STUDENT CORNER',
    to: '/student-corner',
    children: [
      { label: 'Notices & Announcements', to: '/student-corner#notices' },
      { label: 'Download Study Materials', to: '/student-corner#assignments' },
      { label: 'Holiday Homework', to: '/student-corner?type=HOLIDAY_HOMEWORK#assignments' },
      { label: 'Examination Information', to: '/student-corner#examinations' },
      { label: 'Achievements', to: '/student-corner#achievements' },
    ],
  },
  { label: 'MANDATORY DISCLOSURE', to: '/mandatory-disclosure' },
  { label: 'GALLERY', to: '/gallery' },
  { label: 'CONTACT US', to: '/contact' },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const location = useLocation();

  return (
    <header className="w-full z-50 sticky top-0 bg-white/95 backdrop-blur-md border-b border-[#E6F0F8] shadow-xs">
      {/* Top Contact Bar */}
      <div className="bg-[#00243D] text-white text-xs py-2">
        <div className="container-mhps flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-white/90">
            <MapPin className="w-3.5 h-3.5 text-[#F9B101] shrink-0" />
            <span>Azad Nagar, Bhuli Road, Dhanbad, Jharkhand – 828104</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:+918271840389"
              className="flex items-center gap-1.5 hover:text-[#F9B101] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#FAA011]" />
              <span>+91 8271840389</span>
            </a>
            <a
              href="mailto:mhrps.dhn@gmail.com"
              className="flex items-center gap-1.5 hover:text-[#F9B101] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#FAA011]" />
              <span>mhrps.dhn@gmail.com</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="container-mhps flex items-center justify-between h-20 gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-11 h-11 rounded-full bg-[#03489F] text-white flex items-center justify-center shadow-sm group-hover:bg-[#00477A] transition-colors">
            <GraduationCap className="w-6 h-6 text-[#F9B101]" />
          </div>
          <div>
            <div className="font-serif-display font-bold text-base sm:text-lg leading-tight text-[#00243D]">
              Mother Haleema (RA)
            </div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[#03489F]">
              Public School • Dhanbad
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
            if (!item.children) {
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`px-2.5 py-2 text-[12px] font-semibold tracking-wide rounded-lg transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#03489F] bg-[#E6F0F8]/70'
                      : 'text-[#00243D] hover:text-[#03489F] hover:bg-[#E6F0F8]/40'
                  }`}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <div key={item.label} className="relative group">
                <Link
                  to={item.to}
                  className={`flex items-center gap-1 px-2.5 py-2 text-[12px] font-semibold tracking-wide rounded-lg transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#03489F] bg-[#E6F0F8]/70'
                      : 'text-[#00243D] hover:text-[#03489F] hover:bg-[#E6F0F8]/40'
                  }`}
                >
                  {item.label}
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </Link>
                <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                  <div className="w-60 bg-white rounded-2xl shadow-xl border border-[#E6F0F8] py-2">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.label}
                        to={sub.to}
                        className="block px-4 py-2 text-sm text-[#00243D] hover:bg-[#E6F0F8]/60 hover:text-[#03489F] transition-colors"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0 xl:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg text-[#00243D] hover:bg-[#E6F0F8]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-[#E6F0F8] max-h-[80vh] overflow-y-auto">
          <div className="container-mhps py-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <div key={item.label} className="border-b border-[#E6F0F8]/60 last:border-none pb-1">
                {item.children ? (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdown(openDropdown === item.label ? null : item.label)
                      }
                      className="w-full flex items-center justify-between py-2.5 px-2 text-sm font-semibold text-[#00243D]"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          openDropdown === item.label ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openDropdown === item.label && (
                      <div className="pl-4 pb-2 space-y-1">
                        {item.children.map((sub) => (
                          <Link
                            key={sub.label}
                            to={sub.to}
                            onClick={() => setMobileOpen(false)}
                            className="block py-1.5 px-2 text-sm text-[#666666] hover:text-[#03489F]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 px-2 text-sm font-semibold text-[#00243D] hover:text-[#03489F]"
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
