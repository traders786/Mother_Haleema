import { ReactNode, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  LayoutDashboard,
  UserPlus,
  BookOpen,
  FileText,
  Bell,
  Calendar,
  Award,
  Image,
  ShieldCheck,
  Mail,
  Settings,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  roleName: string;
  roleDisplayName?: string;
  permissions: string[];
}

const ADMIN_LINKS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, perm: 'dashboard:view' },
  { label: 'Admissions & Prospectus', to: '/admin/admissions', icon: UserPlus, perm: 'admissions:manage' },
  { label: 'Academics & Syllabus', to: '/admin/academics', icon: BookOpen, perm: 'syllabus:manage' },
  { label: 'Assignments & Materials', to: '/admin/assignments', icon: FileText, perm: 'assignments:manage' },
  { label: 'Notices & Calendar', to: '/admin/notices', icon: Bell, perm: 'notices:manage' },
  { label: 'Gallery & Achievements', to: '/admin/media', icon: Image, perm: 'gallery:manage' },
  { label: 'Mandatory Disclosure', to: '/admin/disclosure', icon: ShieldCheck, perm: 'disclosure:manage' },
  { label: 'Pages & School Info', to: '/admin/settings', icon: Settings, perm: 'settings:manage' },
  { label: 'Contact Enquiries', to: '/admin/contacts', icon: Mail, perm: 'contacts:manage' },
  { label: 'Users & Audit Logs', to: '/admin/users', icon: Users, perm: 'users:manage' },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-me'],
    queryFn: () => apiFetch<{ user: AdminUser }>('/api/auth/me'),
    retry: false,
  });

  useEffect(() => {
    if (isError) {
      navigate('/admin/login');
    }
  }, [isError, navigate]);

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    navigate('/admin/login');
  };

  if (isLoading || !data?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E6F0F8]/30 text-sm text-[#00243D]">
        Verifying administrator session...
      </div>
    );
  }

  const user = data.user;
  const canAccess = (perm: string) =>
    user.roleName === 'SUPER_ADMIN' || user.permissions.includes(perm);

  return (
    <div className="min-h-screen bg-[#E6F0F8]/35 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#00243D] text-white flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-[#F9B101]" />
            <div>
              <div className="font-serif-display font-bold text-sm">MHPS CMS</div>
              <div className="text-[10px] text-white/60 uppercase tracking-wider">
                {user.roleDisplayName || user.roleName}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white/75"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {ADMIN_LINKS.filter((l) => canAccess(l.perm)).map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#03489F] text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E6F0F8] px-6 py-3.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-[#00243D] hover:bg-[#E6F0F8]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="text-sm font-semibold text-[#00243D]">
            Mother Haleema (RA) Public School — Administration
          </div>
          <div className="text-xs text-[#666666]">
            Signed in as <strong className="text-[#00243D]">{user.name}</strong>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
