import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  Bell,
  FileText,
  BookOpen,
  Image,
  Calendar,
  Activity,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface DashboardData {
  stats: {
    totalAdmissions: number;
    newAdmissions: number;
    publishedNotices: number;
    totalAssignments: number;
    totalSyllabi: number;
    totalAlbums: number;
    upcomingEvents: number;
  };
  recentEnquiries: Array<{
    id: string;
    referenceNumber: string;
    studentName: string;
    applyingForClass: string;
    mobileNumber: string;
    status: string;
    createdAt: string;
  }>;
  recentAudits: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    user?: { name: string } | null;
  }>;
}

export function AdminDashboardPage() {
  const { data } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiFetch<DashboardData>('/api/admin/dashboard'),
  });

  const stats = data?.stats;

  const cards = [
    { label: 'Total Admission Enquiries', value: stats?.totalAdmissions ?? 0, icon: UserPlus, to: '/admin/admissions' },
    { label: 'New Enquiries', value: stats?.newAdmissions ?? 0, icon: UserPlus, to: '/admin/admissions', highlight: true },
    { label: 'Published Notices', value: stats?.publishedNotices ?? 0, icon: Bell, to: '/admin/notices' },
    { label: 'Total Assignments', value: stats?.totalAssignments ?? 0, icon: FileText, to: '/admin/assignments' },
    { label: 'Syllabus Records', value: stats?.totalSyllabi ?? 0, icon: BookOpen, to: '/admin/academics' },
    { label: 'Gallery Albums', value: stats?.totalAlbums ?? 0, icon: Image, to: '/admin/media' },
    { label: 'Upcoming Events', value: stats?.upcomingEvents ?? 0, icon: Calendar, to: '/admin/notices' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#00243D]">
          Dashboard Overview
        </h1>
        <p className="text-sm text-[#666666]">
          Manage website content, admissions, syllabus, and school records from one place.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className={`card-editorial p-5 flex items-center justify-between ${
                c.highlight ? 'border-[#FAA011] bg-[#FAA011]/10' : 'bg-white'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#666666]">{c.label}</p>
                <p className="text-2xl font-bold text-[#00243D] mt-1">{c.value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#E6F0F8] text-[#03489F] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Enquiries */}
        <div className="lg:col-span-7 card-editorial p-6 bg-white space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-lg font-bold text-[#00243D]">
              Recent Admission Enquiries
            </h2>
            <Link to="/admin/admissions" className="text-xs font-bold text-[#03489F] hover:underline">
              Manage All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E6F0F8] text-[#666666]">
                  <th className="py-2 pr-3">Ref #</th>
                  <th className="py-2 pr-3">Student</th>
                  <th className="py-2 pr-3">Class</th>
                  <th className="py-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F0F8]">
                {(data?.recentEnquiries || []).map((eq) => (
                  <tr key={eq.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-[#03489F]">
                      {eq.referenceNumber}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[#00243D]">{eq.studentName}</td>
                    <td className="py-2.5 pr-3">{eq.applyingForClass}</td>
                    <td className="py-2.5 pr-3">
                      <span className="px-2 py-0.5 rounded-full bg-[#E6F0F8] text-[#03489F] font-bold">
                        {eq.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {!data?.recentEnquiries?.length && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#666666]">
                      No admission enquiries submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Audit Activity */}
        <div className="lg:col-span-5 card-editorial p-6 bg-white space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#03489F]" />
            <h2 className="font-serif-display text-lg font-bold text-[#00243D]">
              Recent Activity
            </h2>
          </div>
          <div className="space-y-3">
            {(data?.recentAudits || []).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between text-xs pb-2.5 border-b border-[#E6F0F8] last:border-none"
              >
                <div>
                  <span className="font-bold text-[#00243D]">{log.action}</span>{' '}
                  <span className="text-[#666666]">{log.entityType}</span>
                  {log.user?.name && (
                    <span className="text-[#03489F]"> by {log.user.name}</span>
                  )}
                </div>
                <span className="text-[#666666]">
                  {new Date(log.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
