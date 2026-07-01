import React, { lazy, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { MobileNav } from '@/components/MobileNav';
import { DesktopNav } from '@/components/DesktopNav';

const Home = lazy(() => import('@/pages/Home').then(m => ({ default: m.Home })));
const Manage = lazy(() => import('@/pages/Manage').then(m => ({ default: m.Manage })));
const CourseDetail = lazy(() => import('@/pages/CourseDetail').then(m => ({ default: m.CourseDetail })));
const Share = lazy(() => import('@/pages/Share').then(m => ({ default: m.Share })));
const NotFound = lazy(() => import('@/pages/NotFound').then(m => ({ default: m.NotFound })));
const Login = lazy(() => import('@/pages/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('@/pages/Register').then(m => ({ default: m.Register })));
const DataManagement = lazy(() => import('@/pages/DataManagement').then(m => ({ default: m.DataManagement })));
const MapPage = lazy(() => import('@/pages/MapPage').then(m => ({ default: m.MapPage })));
const Settings = lazy(() => import('@/pages/Settings').then(m => ({ default: m.Settings })));
const Finance = lazy(() => import('@/pages/Finance').then(m => ({ default: m.Finance })));
const Statistics = lazy(() => import('@/pages/Statistics').then(m => ({ default: m.Statistics })));
const Budget = lazy(() => import('@/pages/Budget').then(m => ({ default: m.BudgetPage })));
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

const Loading: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

export const AppRouter: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  return (
    <Router>
      <Suspense fallback={<Loading />}>
        {isAuthenticated && <DesktopNav />}
        <div className={isAuthenticated ? "md:ml-64" : ""}>
          <Routes>
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/manage" element={<ProtectedRoute><Manage /></ProtectedRoute>} />
            <Route path="/course/:id" element={<ProtectedRoute><CourseDetail /></ProtectedRoute>} />
            <Route path="/data" element={<ProtectedRoute><DataManagement /></ProtectedRoute>} />
            <Route path="/map" element={<ProtectedRoute><MapPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/finance" element={<ProtectedRoute><Finance /></ProtectedRoute>} />
            <Route path="/statistics" element={<ProtectedRoute><Statistics /></ProtectedRoute>} />
            <Route path="/budget" element={<ProtectedRoute><Budget /></ProtectedRoute>} />
            <Route path="/share" element={<Share />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
        {isAuthenticated && <MobileNav />}
      </Suspense>
    </Router>
  );
};