// ==========================================================================
// APAG SIS | Hệ thống cố vấn thông minh - Main Application Router & Entry
// ==========================================================================

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { RoleGuard } from './components/common/RoleGuard';
import { ForceChangePasswordModal } from './components/common/ForceChangePasswordModal';

// Public Pages
const Login = lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));
const PublicPortalLayout = lazy(() => import('./pages/public/PublicPortal').then(m => ({ default: m.PublicPortalLayout })));
const PublicHomePage = lazy(() => import('./pages/public/PublicPortal').then(m => ({ default: m.PublicHomePage })));
const PublicFormsPage = lazy(() => import('./pages/public/PublicPortal').then(m => ({ default: m.PublicFormsPage })));
const PublicCollectionsPage = lazy(() => import('./pages/public/PublicPortal').then(m => ({ default: m.PublicCollectionsPage })));
const PublicAnnouncementsPage = lazy(() => import('./pages/public/PublicPortal').then(m => ({ default: m.PublicAnnouncementsPage })));
const PublicDirectoryPage = lazy(() => import('./pages/public/PublicPortal').then(m => ({ default: m.PublicDirectoryPage })));
const SharedDirectory = lazy(() => import('./pages/shared/Directory').then(m => ({ default: m.SharedDirectory })));

// Student Pages
const StudentDashboard = lazy(() => import('./pages/student/Dashboard').then(m => ({ default: m.StudentDashboard })));
const StudentProfile = lazy(() => import('./pages/student/Profile').then(m => ({ default: m.StudentProfile })));
const StudentProgress = lazy(() => import('./pages/student/Progress').then(m => ({ default: m.StudentProgress })));
const StudentCurriculum = lazy(() => import('./pages/student/Curriculum').then(m => ({ default: m.StudentCurriculum })));
const StudentGrades = lazy(() => import('./pages/student/Grades').then(m => ({ default: m.StudentGrades })));
const StudentLearningPath = lazy(() => import('./pages/student/LearningPath').then(m => ({ default: m.StudentLearningPath })));
const StudentTimetable = lazy(() => import('./pages/student/Timetable').then(m => ({ default: m.StudentTimetable })));
const StudentAlerts = lazy(() => import('./pages/student/Alerts').then(m => ({ default: m.StudentAlerts })));
const StudentAiAssistant = lazy(() => import('./pages/student/AiAssistant').then(m => ({ default: m.StudentAiAssistant })));
const StudentNotifications = lazy(() => import('./pages/student/Notifications').then(m => ({ default: m.StudentNotifications })));
const StudentSettings = lazy(() => import('./pages/student/Settings').then(m => ({ default: m.StudentSettings })));
const StudentForms = lazy(() => import('./pages/student/Forms').then(m => ({ default: m.StudentForms })));
const StudentCollections = lazy(() => import('./pages/student/Collections').then(m => ({ default: m.StudentCollections })));
const StudentTrainingScores = lazy(() => import('./pages/student/TrainingScores').then(m => ({ default: m.StudentTrainingScores })));
const StudentMessages = lazy(() => import('./pages/student/Messages').then(m => ({ default: m.StudentMessages })));

// Advisor Pages
const AdvisorDashboard = lazy(() => import('./pages/advisor/Dashboard').then(m => ({ default: m.AdvisorDashboard })));
const AdvisorStudents = lazy(() => import('./pages/advisor/Students').then(m => ({ default: m.AdvisorStudents })));
const AdvisorStudentDetail = lazy(() => import('./pages/advisor/StudentDetail').then(m => ({ default: m.AdvisorStudentDetail })));
const AdvisorProgress = lazy(() => import('./pages/advisor/Progress').then(m => ({ default: m.AdvisorProgress })));
const AdvisorLearningPaths = lazy(() => import('./pages/advisor/LearningPaths').then(m => ({ default: m.AdvisorLearningPaths })));
const AdvisorAlerts = lazy(() => import('./pages/advisor/Alerts').then(m => ({ default: m.AdvisorAlerts })));
const AdvisorReports = lazy(() => import('./pages/advisor/Reports').then(m => ({ default: m.AdvisorReports })));
const AdvisorAiAssistant = lazy(() => import('./pages/advisor/AiAssistant').then(m => ({ default: m.AdvisorAiAssistant })));
const AdvisorNotifications = lazy(() => import('./pages/advisor/Notifications').then(m => ({ default: m.AdvisorNotifications })));
const AdvisorSettings = lazy(() => import('./pages/advisor/Settings').then(m => ({ default: m.AdvisorSettings })));
const AdvisorFormsAndTraining = lazy(() => import('./pages/advisor/FormsAndTraining').then(m => ({ default: m.AdvisorFormsAndTraining })));
const AdvisorCollections = lazy(() => import('./pages/advisor/Collections').then(m => ({ default: m.AdvisorCollections })));
const AdvisorMessages = lazy(() => import('./pages/advisor/Messages').then(m => ({ default: m.AdvisorMessages })));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard').then(m => ({ default: m.AdminDashboard })));
const AdminStudents = lazy(() => import('./pages/admin/Students').then(m => ({ default: m.AdminStudents })));
const AdminCourses = lazy(() => import('./pages/admin/Courses').then(m => ({ default: m.AdminCourses })));
const AdminCurriculum = lazy(() => import('./pages/admin/Curriculum').then(m => ({ default: m.AdminCurriculum })));
const AdminUsers = lazy(() => import('./pages/admin/Users').then(m => ({ default: m.AdminUsers })));
const AdminKnowledgeBase = lazy(() => import('./pages/admin/KnowledgeBase').then(m => ({ default: m.AdminKnowledgeBase })));
const AdminRegulations = lazy(() => import('./pages/admin/Regulations').then(m => ({ default: m.AdminRegulations })));
const AdminAiAgent = lazy(() => import('./pages/admin/AiAgent').then(m => ({ default: m.AdminAiAgent })));
const AdminReports = lazy(() => import('./pages/admin/Reports').then(m => ({ default: m.AdminReports })));
const AdminSystem = lazy(() => import('./pages/admin/System').then(m => ({ default: m.AdminSystem })));
const AdminSettings = lazy(() => import('./pages/admin/Settings').then(m => ({ default: m.AdminSettings })));
const FormsAdmin = lazy(() => import('./pages/admin/FormsAdmin').then(m => ({ default: m.FormsAdmin })));
const CollectionsAdmin = lazy(() => import('./pages/admin/CollectionsAdmin').then(m => ({ default: m.CollectionsAdmin })));
const CommunicationsAdmin = lazy(() => import('./pages/admin/CommunicationsAdmin').then(m => ({ default: m.CommunicationsAdmin })));
const MessagesAndTrainingAdmin = lazy(() => import('./pages/admin/MessagesAndTrainingAdmin').then(m => ({ default: m.MessagesAndTrainingAdmin })));

/**
 * Smart Root Redirector based on user role and session state
 */
const RootRedirect: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--background)' }}>
        <div style={{ textAlign: 'center' }}>
          <img src="/assets/images/apag-logo.png" alt="APAG" style={{ height: '40px', marginBottom: '16px' }} />
          <div className="text-secondary" style={{ fontSize: '0.875rem' }}>Đang nạp dữ liệu APAG...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/portal" replace />;
  }

  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'advisor') return <Navigate to="/advisor/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
};

const AppRoutes: React.FC = () => {
  const { user } = useAuth();
  if (user?.mustChangePassword) {
    return <ForceChangePasswordModal />;
  }

  return (
    <Routes>
      {/* Public Authentication & Guest Portal Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/pages/login.html" element={<Navigate to="/login" replace />} />
      <Route path="/portal" element={<PublicPortalLayout />}>
        <Route index element={<PublicHomePage />} />
        <Route path="forms" element={<PublicFormsPage />} />
        <Route path="collections" element={<PublicCollectionsPage />} />
        <Route path="announcements" element={<PublicAnnouncementsPage />} />
        <Route path="directory" element={<PublicDirectoryPage />} />
      </Route>

      {/* Root Redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Authenticated Application Shell */}
      <Route element={<AppLayout />}>
        {/* Student Module */}
        <Route element={<RoleGuard allowedRoles={['student']} />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/progress" element={<StudentProgress />} />
          <Route path="/student/curriculum" element={<StudentCurriculum />} />
          <Route path="/student/grades" element={<StudentGrades />} />
          <Route path="/student/learning-path" element={<StudentLearningPath />} />
          <Route path="/student/timetable" element={<StudentTimetable />} />
          <Route path="/student/alerts" element={<StudentAlerts />} />
          <Route path="/student/ai-assistant" element={<StudentAiAssistant />} />
          <Route path="/student/notifications" element={<StudentNotifications />} />
          <Route path="/student/settings" element={<StudentSettings />} />
          <Route path="/student/forms" element={<StudentForms />} />
          <Route path="/student/collections" element={<StudentCollections />} />
          <Route path="/student/training-scores" element={<StudentTrainingScores />} />
          <Route path="/student/messages" element={<StudentMessages />} />
          <Route path="/student/directory" element={<SharedDirectory />} />
        </Route>

        {/* Advisor Module */}
        <Route element={<RoleGuard allowedRoles={['advisor']} requiredPermission="advisor.portal" />}>
          <Route path="/advisor/dashboard" element={<AdvisorDashboard />} />
          <Route path="/advisor/students" element={<AdvisorStudents />} />
          <Route path="/advisor/student-detail" element={<AdvisorStudentDetail />} />
          <Route path="/advisor/progress" element={<AdvisorProgress />} />
          <Route path="/advisor/learning-paths" element={<AdvisorLearningPaths />} />
          <Route path="/advisor/alerts" element={<AdvisorAlerts />} />
          <Route path="/advisor/reports" element={<AdvisorReports />} />
          <Route path="/advisor/ai-assistant" element={<AdvisorAiAssistant />} />
          <Route path="/advisor/notifications" element={<AdvisorNotifications />} />
          <Route path="/advisor/settings" element={<AdvisorSettings />} />
          <Route path="/advisor/forms" element={<AdvisorFormsAndTraining />} />
          <Route path="/advisor/collections" element={<AdvisorCollections />} />
          <Route path="/advisor/messages" element={<AdvisorMessages />} />
          <Route path="/advisor/directory" element={<SharedDirectory />} />
        </Route>

        {/* Admin Module */}
        <Route element={<RoleGuard allowedRoles={['admin']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<AdminStudents />} />
          <Route path="/admin/courses" element={<AdminCourses />} />
          <Route path="/admin/curriculum" element={<AdminCurriculum />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/knowledge-base" element={<AdminKnowledgeBase />} />
          <Route path="/admin/regulations" element={<AdminRegulations />} />
          <Route path="/admin/ai-agent" element={<AdminAiAgent />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/system" element={<AdminSystem />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/forms" element={<FormsAdmin />} />
          <Route path="/admin/collections" element={<CollectionsAdmin />} />
          <Route path="/admin/communications" element={<CommunicationsAdmin />} />
          <Route path="/admin/messages-training" element={<MessagesAndTrainingAdmin />} />
        </Route>
      </Route>

      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--background)' }}>
            <div className="text-secondary" style={{ fontSize: '0.875rem' }}>Đang nạp APAG...</div>
          </div>
        }>
          <AppRoutes />
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
