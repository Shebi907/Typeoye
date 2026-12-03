import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { RequireAuth } from './components/auth/RequireAuth';
import { ensureUrduContentLoaded } from './utils/urduContentSync';
import { PageLoader } from './components/ui/PageLoader';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail'));
const OAuthCallback = lazy(() => import('./pages/OAuthCallback'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const NotFound = lazy(() => import('./pages/NotFound'));
const TestMode = lazy(() => import('./pages/TestMode'));
const Practice = lazy(() => import('./pages/Practice'));
const PracticeSetup = lazy(() => import('./pages/PracticeSetup'));
const PracticeSession = lazy(() => import('./pages/PracticeSession'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const Games = lazy(() => import('./pages/Games'));
const Challenge = lazy(() => import('./pages/Challenge'));
const UrduTypingTestSetup = lazy(() => import('./pages/UrduTypingTestSetup'));
const UrduTypingTest = lazy(() => import('./pages/UrduTypingTest'));
const UrduPractice = lazy(() => import('./pages/UrduPractice'));
const UrduPracticeSetup = lazy(() => import('./pages/UrduPracticeSetup'));
const UrduPracticeSession = lazy(() => import('./pages/UrduPracticeSession'));

const Learn = lazy(() => import('./pages/Learn'));
const LessonPlayer = lazy(() => import('./pages/LessonPlayer'));
const UrduLearn = lazy(() => import('./pages/UrduLearn'));
const UrduLessonPlayer = lazy(() => import('./pages/UrduLessonPlayer'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const HowItWorks = lazy(() => import('./pages/HowItWorks'));
const Faq = lazy(() => import('./pages/Faq'));
const SupportCenter = lazy(() => import('./pages/SupportCenter'));
const SupportArticle = lazy(() => import('./pages/SupportArticle'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const Contact = lazy(() => import('./pages/Contact'));
const ProgressPage = lazy(() => import('./pages/Progress'));
const UrduProgressPage = lazy(() => import('./pages/UrduProgress'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const CertificatePage = lazy(() => import('./pages/CertificatePage'));
const Settings = lazy(() => import('./pages/Settings'));
const MyCertificates = lazy(() => import('./pages/MyCertificates'));
const ProfilePage = lazy(() => import('./pages/Profile'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminLessons = lazy(() => import('./pages/admin/AdminLessons'));
const AdminContent = lazy(() => import('./pages/admin/AdminContent'));
const AdminAchievements = lazy(() => import('./pages/admin/AdminAchievements'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminCertificateParagraphs = lazy(() => import('./pages/admin/AdminCertificateParagraphs'));
const AdminUrduContent = lazy(() => import('./pages/admin/AdminUrduContent'));
const AdminUrduLessons = lazy(() => import('./pages/admin/AdminUrduLessons'));
const Resources = lazy(() => import('./pages/Resources'));

/**
 * The Test page doubles as the certificate timed-test flow, distinguished only
 * by `?cert=1` in the URL. React Router matches both to the same route element
 * and does NOT remount it when only the search params change, so a finished
 * engine + result modal would leak from one flow into the other. Keying the
 * component on the search string forces a fresh mount whenever the flow flips.
 */
function TestRoute() {
  const { search } = useLocation();
  return <TestMode key={search} />;
}

/**
 * The root "/" always shows the marketing landing page (the intended Home),
 * regardless of sign-in state. Signed-in users' personalized home is the
 * Progress page (/progress), which the navbar links to for them ΓÇö so the old
 * signed-in dashboard is NOT rendered at "/". It lives INSIDE the shared
 * <AppLayout /> route group (as an index route) so navigating away only swaps
 * this page's content ΓÇö never the whole shell (navbar, background sheet,
 * footer). A standalone route wrapper would remount the entire layout on
 * exit, which shows a full-screen flash when leaving Home.
 */
function Home() {
  return <Landing />;
}

export default function App() {
  // Hydrate the Urdu content registry once at startup so admin-published
  // passages/practice items are present for the first Urdu session. Never blocks
  // render — the bundled content is used until (and unless) this resolves.
  useEffect(() => {
    void ensureUrduContentLoaded();
  }, []);

  // Warm the route chunks for the main tool pages in the background once the
  // browser is idle, so navigating to them feels instant instead of pausing
  // on the loading spinner while their code downloads. These are the same
  // modules the lazy routes load, so the imports land in the module cache.
  // Skipped entirely on data-saving or 2G connections.
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || (conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType))) return;

    const warmups: Array<() => Promise<unknown>> = [
      () => import('./pages/TestMode'),
      () => import('./pages/Practice'),
      () => import('./pages/Learn'),
      () => import('./pages/UrduTypingTestSetup'),
      () => import('./pages/UrduPractice'),
      () => import('./pages/UrduLearn'),
      () => import('./pages/Games'),
      () => import('./pages/Challenge'),
      () => import('./pages/Leaderboard'),
      () => import('./pages/Blog'),
    ];

    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }).requestIdleCallback;

    let index = 0;
    let cancelled = false;
    const schedule = (fn: () => void, delay: number) => {
      if (ric) ric(fn, { timeout: 4000 });
      else window.setTimeout(fn, delay);
    };
    const step = () => {
      if (cancelled) return;
      warmups.slice(index, index + 3).forEach((load) => {
        void load().catch(() => undefined);
      });
      index += 3;
      if (index < warmups.length) schedule(step, 1200);
    };
    const start = () => schedule(step, 800);

    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', start);
    };
  }, []);

  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Route>

      {/* Google OAuth round-trip ΓÇö standalone (no login layout, no app shell). */}
      <Route path="/oauth/callback" element={<Suspense fallback={<PageLoader />}><OAuthCallback /></Suspense>} />

      {/* Website shell ΓÇö ONE persistent AppLayout for the entire app (navbar,
          background sheet, footer). Sign-in-independent pages live directly in
          it; account pages are nested behind the <RequireAuth /> guard.

          Because there is a single shell instance, React Router NEVER unmounts
          the navbar/sheet/footer when moving between pages (e.g. Test ΓåÆ My
          Profile) ΓÇö it only swaps the <Outlet /> content. That is what prevents
          a full-screen white flash: no layout teardown + instant data. */}
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="/test" element={<TestRoute />} />
          <Route path='/urdu-typing-test/setup' element={<UrduTypingTestSetup />} />
          <Route path='/urdu-typing-test' element={<UrduTypingTest />} />
          <Route path='/urdu-practice' element={<UrduPractice />} />
          <Route path='/urdu-practice/:slug' element={<UrduPracticeSetup />} />
          <Route path='/urdu-practice/:slug/session' element={<UrduPracticeSession />} />
        <Route path="/certificate" element={<CertificatePage />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/practice/:slug" element={<PracticeSetup />} />
        <Route path="/practice/:slug/session" element={<PracticeSession />} />
        <Route path="/lessons" element={<Learn />} />
        <Route path="/lessons/:id" element={<LessonPlayer />} />
        <Route path="/urdu-lessons" element={<UrduLearn />} />
        <Route path="/urdu-lessons/:id" element={<UrduLessonPlayer />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/resources/keyboard-downloads" element={<Resources kind="keyboard-downloads" />} />
        <Route path="/resources/keyboard-layouts" element={<Resources kind="keyboard-layouts" />} />
        <Route path="/resources/keyboard-layouts/:layoutId" element={<Resources kind="keyboard-layouts" />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/support" element={<SupportCenter />} />
        <Route path="/support/:slug" element={<SupportArticle />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/games" element={<Games />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />

        {/* Typing Challenge LANDING page ΓÇö deliberately public (outside the
            RequireAuth guard below) so search crawlers and guests can render
            and index it. It only markets the feature; actually creating or
            joining a challenge still requires an account, and ChallengeHome
            sends guests to /login before any write. The private match session
            (/challenge/:code) stays inside the guard below. */}
        <Route path="/challenge" element={<Challenge />} />

        {/* Account pages ΓÇö sign-in required. The guard is nested INSIDE the
            shared shell, so entering these routes (e.g. My Profile) swaps only
            the page content and never remounts the layout. */}
        <Route element={<RequireAuth />}>
          <Route path="/analytics" element={<Analytics />} />
          {/* Private match sessions: invite links, live lobbies, live stats and
              per-player results. Auth-gated and noindex. */}
          <Route path="/challenge/:code" element={<Challenge />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/progress/test" element={<ProgressPage />} />
          <Route path="/progress/practice" element={<ProgressPage />} />
          <Route path="/progress/learn" element={<ProgressPage />} />
          <Route path="/progress/achievements" element={<ProgressPage />} />
          {/* Urdu course progress — a fully separate page so English and Urdu
              stats, learn progress and achievements never mix. */}
          <Route path="/progress/urdu" element={<UrduProgressPage />} />
          <Route path="/progress/urdu/test" element={<UrduProgressPage />} />
          <Route path="/progress/urdu/practice" element={<UrduProgressPage />} />
          <Route path="/progress/urdu/learn" element={<UrduProgressPage />} />
          <Route path="/progress/urdu/achievements" element={<UrduProgressPage />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/certificates" element={<MyCertificates />} />
          <Route path="/profile/:id" element={<ProfilePage />} />

          {/* Admin Panel ΓÇö route is guarded inside AdminLayout (admin role only). */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="lessons" element={<AdminLessons />} />
            <Route path="urdu-lessons" element={<AdminUrduLessons />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="achievements" element={<AdminAchievements />} />
            <Route path="certificate-paragraphs" element={<AdminCertificateParagraphs />} />
            <Route path="urdu-content" element={<AdminUrduContent />} />
            <Route path="settings" element={<AdminSettings />} />
            {/* Unknown admin sub-paths go back to the admin dashboard */}
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>

        {/* 404 — any URL that matched nothing above (typos, old bookmarks,
            removed pages) shows the Not Found page inside the shared shell.
            Defined routes (including the RequireAuth ones above) always win
            over this splat, so signed-out visits to real account pages still
            redirect to /login as before. */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}




