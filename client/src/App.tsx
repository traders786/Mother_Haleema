import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { AdmissionsPage } from '@/pages/AdmissionsPage';
import { AcademicsPage } from '@/pages/AcademicsPage';
import { ClassSyllabusPage } from '@/pages/ClassSyllabusPage';
import { StudentCornerPage } from '@/pages/StudentCornerPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { MandatoryDisclosurePage } from '@/pages/MandatoryDisclosurePage';
import { ContactPage } from '@/pages/ContactPage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminLayout } from '@/pages/admin/AdminLayout';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminAdmissionsPage } from '@/pages/admin/AdminAdmissionsPage';
import { AdminAcademicsPage } from '@/pages/admin/AdminAcademicsPage';
import {
  AdminAssignmentsPage,
  AdminNoticesCalendarPage,
} from '@/pages/admin/AdminAssignmentsNoticesPage';
import {
  AdminMediaPage,
  AdminDisclosurePage,
  AdminSettingsPage,
  AdminContactsPage,
  AdminUsersPage,
} from '@/pages/admin/AdminContentPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
          <Route path="/admissions" element={<PublicLayout><AdmissionsPage /></PublicLayout>} />
          <Route path="/academics" element={<PublicLayout><AcademicsPage /></PublicLayout>} />
          <Route path="/academics/class/:slug" element={<PublicLayout><ClassSyllabusPage /></PublicLayout>} />
          <Route path="/student-corner" element={<PublicLayout><StudentCornerPage /></PublicLayout>} />
          <Route path="/calendar" element={<PublicLayout><CalendarPage /></PublicLayout>} />
          <Route path="/gallery" element={<PublicLayout><GalleryPage /></PublicLayout>} />
          <Route path="/mandatory-disclosure" element={<PublicLayout><MandatoryDisclosurePage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminLayout><AdminDashboardPage /></AdminLayout>} />
          <Route path="/admin/admissions" element={<AdminLayout><AdminAdmissionsPage /></AdminLayout>} />
          <Route path="/admin/academics" element={<AdminLayout><AdminAcademicsPage /></AdminLayout>} />
          <Route path="/admin/assignments" element={<AdminLayout><AdminAssignmentsPage /></AdminLayout>} />
          <Route path="/admin/notices" element={<AdminLayout><AdminNoticesCalendarPage /></AdminLayout>} />
          <Route path="/admin/media" element={<AdminLayout><AdminMediaPage /></AdminLayout>} />
          <Route path="/admin/disclosure" element={<AdminLayout><AdminDisclosurePage /></AdminLayout>} />
          <Route path="/admin/settings" element={<AdminLayout><AdminSettingsPage /></AdminLayout>} />
          <Route path="/admin/contacts" element={<AdminLayout><AdminContactsPage /></AdminLayout>} />
          <Route path="/admin/users" element={<AdminLayout><AdminUsersPage /></AdminLayout>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
