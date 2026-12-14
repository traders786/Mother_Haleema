import { Link } from 'react-router-dom';
import { GraduationCap, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="bg-[#00243D] text-white pt-16 pb-8">
      <div className="container-mhps">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#03489F] flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-[#F9B101]" />
              </div>
              <div>
                <div className="font-serif-display font-bold text-lg leading-tight">
                  Mother Haleema (RA)
                </div>
                <div className="text-xs text-[#F9B101] uppercase tracking-wider font-semibold">
                  Public School (MHPS)
                </div>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">
              Nurturing young minds from Nursery to Class X through strong academic foundations,
              Islamic &amp; moral values, creativity, and holistic child development.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif-display text-base font-semibold mb-4 text-white">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Admissions', to: '/admissions' },
                { label: 'Academics', to: '/academics' },
                { label: 'Student Corner', to: '/student-corner' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Contact Us', to: '/contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1.5 hover:text-[#F9B101] transition-colors"
                  >
                    <ArrowRight className="w-3 h-3 text-[#FAA011]" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Academic Links */}
          <div>
            <h3 className="font-serif-display text-base font-semibold mb-4 text-white">
              Academic Links
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {[
                { label: 'Classes (Nursery – X)', to: '/academics#classes' },
                { label: 'Class-wise Syllabus', to: '/academics/class/nursery' },
                { label: 'Academic Calendar', to: '/calendar' },
                { label: 'Assignments & Homework', to: '/student-corner#assignments' },
                { label: 'Notices & Announcements', to: '/student-corner#notices' },
                { label: 'Mandatory Disclosure', to: '/mandatory-disclosure' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1.5 hover:text-[#F9B101] transition-colors"
                  >
                    <ArrowRight className="w-3 h-3 text-[#FAA011]" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif-display text-base font-semibold mb-4 text-white">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F9B101] shrink-0 mt-0.5" />
                <span>Azad Nagar, Bhuli Road, Dhanbad, Jharkhand – 828104</span>
              </li>
              <li>
                <a
                  href="tel:+918271840389"
                  className="flex items-center gap-2.5 hover:text-[#F9B101] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#F9B101] shrink-0" />
                  <span>+91 8271840389</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:mhrps.dhn@gmail.com"
                  className="flex items-center gap-2.5 hover:text-[#F9B101] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#F9B101] shrink-0" />
                  <span>mhrps.dhn@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} Mother Haleema (RA) Public School (MHPS), Dhanbad. All
            rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/mandatory-disclosure" className="hover:text-white transition-colors">
              Mandatory Disclosure
            </Link>
            <Link
              to="/admin/login"
              className="px-3.5 py-1.5 rounded-full bg-[#03489F] hover:bg-[#0066B0] text-white font-semibold transition-colors"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
