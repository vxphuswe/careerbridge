'use client';

import React, { useLayoutEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import { LanguageProvider } from './i18n';
import { SeasonProvider } from './lib/season';
import SeasonEffects from './components/SeasonEffects';
import AppLayout from './components/Layout';
import AuthPage from './pages/AuthPage';
import ForgotPage from './pages/ForgotPage';
import OnboardingPage from './pages/OnboardingPage';
import AssessmentPage from './pages/AssessmentPage';
import DashboardPage from './pages/DashboardPage';
import ReportPage from './pages/ReportPage';
import SkillsPage from './pages/SkillsPage';
import PlanPage from './pages/PlanPage';
import LessonsPage from './pages/LessonsPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';

// Every navigation starts at the top of the new page.
function ScrollReset() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Splash() {
  return <div className="center-screen"><span className="brand-mark splash"><span className="spinner" /></span></div>;
}

function RequireAuth() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
// Pages inside the app need a profile; send new accounts to onboarding.
function RequireProfile() {
  const { user } = useAuth();
  return user?.profile ? <Outlet /> : <Navigate to="/onboarding" replace />;
}
function EntryRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  return <Navigate to={user ? (user.profile ? '/dashboard' : '/onboarding') : '/login'} replace />;
}
function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  return user ? <Navigate to={user.profile ? '/dashboard' : '/onboarding'} replace /> : children;
}

export default function App() {
  return <MotionConfig reducedMotion="user">
    <LanguageProvider>
     <SeasonProvider>
      <SeasonEffects />
      <BrowserRouter>
        <ScrollReset />
        <AuthProvider>
          <Routes>
            <Route path="/" element={<EntryRedirect />} />
            <Route path="/login" element={<GuestOnly><AuthPage /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><AuthPage /></GuestOnly>} />
            <Route path="/forgot-password" element={<ForgotPage />} />
            <Route element={<RequireAuth />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route element={<RequireProfile />}>
                <Route path="/assessment" element={<AssessmentPage />} />
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/report" element={<ReportPage />} />
                  <Route path="/skills" element={<SkillsPage />} />
                  <Route path="/plan" element={<PlanPage />} />
                  <Route path="/learn" element={<LessonsPage />} />
                  <Route path="/coach" element={<ChatPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<EntryRedirect />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
     </SeasonProvider>
    </LanguageProvider>
  </MotionConfig>;
}

