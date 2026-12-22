import React, { useLayoutEffect, useEffect, useState } from 'react';
import { NavDropdown } from './NavDropdown';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Sun, Monitor, LogOut, ShieldCheck, Menu, X, Lock, Settings } from 'lucide-react';
import { Logo } from './Logo';
import { GamesDropdown } from './GamesDropdown';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { authService } from '../../services/auth.service';
import { Avatar } from '../ui/Avatar';
import { Spinner } from '../ui/Spinner';
import { RESOURCE_PAGE_LINKS } from '../../data/resources';
import { preloadRoute } from '../../utils/preloadRoute';

const navLinks = [
  { to: '/', label: 'Home' },
  
  
  
  { to: '/test', label: 'Test' },
  { to: '/practice', label: 'Practice' },
  { to: '/lessons', label: 'Learn' },
  { to: '/games', label: 'Games' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/certificate', label: 'Certificate' },
  
];

export function Navbar() {
  const { user, profile, isAuthenticated, isSessionChecked, logout } = useAuthStore();
  const { theme, setTheme } = useSettingsStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileResourceNotice, setMobileResourceNotice] = useState<string | null>(null);

  // Close menus on navigation or Escape. Runs before paint so a just-closed
  // menu never overlays the destination page's first frame.
  useLayoutEffect(() => { setMobileOpen(false); setUserMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!userMenuOpen && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setUserMenuOpen(false); setMobileOpen(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [userMenuOpen, mobileOpen]);

  const effectiveDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const cycleTheme = () => setTheme(effectiveDark ? 'light' : 'dark');
  // In dark mode show the sun ("switch to light" affordance); otherwise unchanged.
  const ThemeIcon = theme === 'system' ? Monitor : Sun;

  const signOut = async () => {
    // Leave protected routes first (while still authed) so the requireAuth
    // guard can't race us to /login, then hit the API and clear local state.
    navigate('/', { replace: true });
    try { await authService.logout(); } catch { /* session already gone */ }
    logout();
  };

  // While the boot-time session check (/auth/me) is still running we don't yet
  // know if this visitor is signed in. Until it settles, show neither the
  // signed-in avatar nor the guest Sign in / Get Started buttons — a stale
  // token must never render a profile icon, and a real session must not flash
  // the guest buttons either.
  const checkingSession = !isSessionChecked;
  const guest = isSessionChecked && !isAuthenticated;

  // Signed-in users don't have a "Home" destination — their home is the
  // Progress page. Keep the item only for guests (and while the session is
  // still being verified, where Home is the safe default).
  const links = isSessionChecked && isAuthenticated ? navLinks.filter((l) => l.to !== '/') : navLinks;
  // The Games dropdown is the desktop entry point for the Typing Challenge
  // (and the other games). It was previously gated to development while those
  // features were unfinished, which left production desktop users with only a
  // plain "Games" link and no way to reach /challenge — even though the route,
  // backend and realtime socket were all deployed. The mobile menu already
  // linked to /challenge unconditionally, so it now renders in every
  // environment for consistency.
  const gamesDropdownEnabled = true;
  const barLinks = gamesDropdownEnabled ? links.filter((l) => l.to !== '/games') : links;
  const gamesIndex = Math.max(0, barLinks.findIndex((l) => l.to === '/games'));
  // Split at Games: links before it (Home…Games / Home…Learn) and links after
  // it (Leaderboard, Certificate). Progress is rendered as a separate direct
  // link for signed-in users.
  const beforeGames = gamesDropdownEnabled
    ? barLinks.filter((l) => l.to !== '/leaderboard' && l.to !== '/certificate')
    : barLinks.slice(0, gamesIndex + 1);
  const afterGames = gamesDropdownEnabled
    ? barLinks.filter((l) => l.to === '/leaderboard' || l.to === '/certificate')
    : barLinks.slice(gamesIndex + 1);

  return (
    <header className="navbar-sticky sticky top-0 z-50">
      <div className="navbar-gradient relative flex items-center h-16 px-4 sm:px-6">
        {/* Decorative layer — self-clipped so popovers can escape the bar */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[inherit]" aria-hidden="true">
          <span className="navbar-gradient-circle w-48 h-48 -left-14 -top-24" />
          <span className="navbar-gradient-circle w-60 h-60 -right-20 -bottom-32" style={{ opacity: 0.65 }} />
          <span className="navbar-gradient-circle w-28 h-28 right-[38%] -top-16" style={{ opacity: 0.5 }} />
        </div>

        <Link to={guest ? '/' : isAuthenticated ? '/progress' : '/'} onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)} onFocus={(event) => preloadRoute(event.currentTarget.pathname)} className="navbar-logo-hover relative flex items-center flex-shrink-0">
          <Logo size={25} gap={5} />
        </Link>

        <nav className="hidden lg:flex items-center gap-1.5 ml-6">
          {beforeGames.map(({ to, label }) => {
            if (to === '/test') return <NavDropdown key={to} label="Test" options={[{label:'English Typing Test', href:'/test'}, {label:'Urdu Typing Test', href:'/urdu-typing-test/setup'}]} />;
            if (to === '/practice') return <NavDropdown key={to} label="Practice" options={[{label:'English Practice', href:'/practice'}, {label:'Urdu Practice', href:'/urdu-practice'}]} />;
            if (to === '/lessons') return <NavDropdown key={to} label="Learn" options={[{label:'Learn English', href:'/lessons'}, {label:'Learn Urdu', href:'/urdu-lessons'}]} />;
            const isCertMode = to === '/test' && location.search.includes('cert=1');
            const forceActive = to === '/certificate' && location.search.includes('cert=1');
            return (
              <NavLink
                key={to}
                to={to}
                onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)}
                onFocus={(event) => preloadRoute(event.currentTarget.pathname)}
                end={to === '/'}
                className={({ isActive }) => {
                  const active = forceActive || (isActive && !isCertMode);
                  return `relative px-3.5 py-2 rounded-full text-sm font-semibold transition-all duration-200 navbar-link${active ? ' navbar-link-active' : ''}`;
                }}
                style={({ isActive }) => {
                  const active = forceActive || (isActive && !isCertMode);
                  return {
                    color: active ? '#1B2340' : '#ffffff',
                    backgroundColor: active ? '#ffffff' : 'transparent',
                    fontWeight: active ? 800 : 600,
                    border: active ? '1px solid rgba(27, 35, 64, 0.12)' : '1px solid transparent',
                    boxShadow: active
                      ? '0 2px 6px rgba(27, 35, 64, 0.25), 0 6px 18px rgba(15, 23, 42, 0.18)'
                      : 'none',
                  };
                }}
              >
                {label}
              </NavLink>
            );
          })}

          {gamesDropdownEnabled && <GamesDropdown />}

          <NavDropdown label="Resources" options={RESOURCE_PAGE_LINKS} />

          {isAuthenticated && (
            <NavLink
              to="/progress"
              onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)}
              onFocus={(event) => preloadRoute(event.currentTarget.pathname)}
              className={({ isActive }) => `relative px-3.5 py-2 rounded-full text-sm font-semibold transition-all duration-200 navbar-link${isActive ? ' navbar-link-active' : ''}`}
              style={({ isActive }) => ({
                color: isActive ? '#1B2340' : '#ffffff',
                backgroundColor: isActive ? '#ffffff' : 'transparent',
                fontWeight: isActive ? 800 : 600,
                border: isActive ? '1px solid rgba(27, 35, 64, 0.12)' : '1px solid transparent',
                boxShadow: isActive
                  ? '0 2px 6px rgba(27, 35, 64, 0.25), 0 6px 18px rgba(15, 23, 42, 0.18)'
                  : 'none',
              })}
            >
              Progress
            </NavLink>
          )}

          {afterGames.map(({ to, label }) => {
            const isCertMode = to === '/test' && location.search.includes('cert=1');
            const forceActive = to === '/certificate' && location.search.includes('cert=1');
            return (
              <NavLink
                key={to}
                to={to}
                onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)}
                onFocus={(event) => preloadRoute(event.currentTarget.pathname)}
                end={to === '/'}
                className={({ isActive }) => {
                  const active = forceActive || (isActive && !isCertMode);
                  return `relative px-3.5 py-2 rounded-full text-sm font-semibold transition-all duration-200 navbar-link${active ? ' navbar-link-active' : ''}`;
                }}
                style={({ isActive }) => {
                  const active = forceActive || (isActive && !isCertMode);
                  return {
                    color: active ? '#1B2340' : '#ffffff',
                    backgroundColor: active ? '#ffffff' : 'transparent',
                    fontWeight: active ? 800 : 600,
                    border: active ? '1px solid rgba(27, 35, 64, 0.12)' : '1px solid transparent',
                    boxShadow: active
                      ? '0 2px 6px rgba(27, 35, 64, 0.25), 0 6px 18px rgba(15, 23, 42, 0.18)'
                      : 'none',
                  };
                }}
              >
                {label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={cycleTheme}
            className="ng-icon-btn p-2 rounded-full relative"
            aria-label={`Theme: ${theme}`}
            data-testid="navbar-theme"
          >
            <ThemeIcon size={18} />
          </button>

          {checkingSession && (
            <span className="hidden sm:flex items-center gap-2" aria-hidden="true">
              <Spinner size="sm" style={{ color: 'rgba(255,255,255,0.7)' }} />
            </span>
          )}

          {guest && (
            <span className="hidden sm:flex items-center gap-2">
              <Link to="/login" className="btn btn-sm gpill-signin">Sign in</Link>
              <Link to="/register" className="btn btn-sm gpill-start">Get Started</Link>
            </span>
          )}

          {isAuthenticated && (
            <div className="relative">
              <button
                data-testid="navbar-avatar"
                onClick={() => setUserMenuOpen((value) => !value)}
                aria-expanded={userMenuOpen}
                className="ng-icon-btn p-1 pr-2 rounded-full flex items-center gap-2"
              >
                <Avatar src={profile?.avatarUrl} name={profile?.displayName ?? user?.username} size={32} />
                <span className="hidden xl:block text-sm font-semibold max-w-[7.5rem] truncate" style={{ color: '#ffffff' }}>
                  {profile?.displayName ?? user?.username}
                </span>
              </button>
              {userMenuOpen && (
                <>
                  {/* Click-outside catcher — sits under the button and the menu */}
                  <div className="fixed inset-0 z-30" onClick={() => setUserMenuOpen(false)} />
                  <div
                    data-testid="profile-dropdown"
                    className="navbar-dropdown absolute right-0 top-full mt-2 w-52 card p-1.5 z-50 shadow-xl border border-[var(--color-border)]"
                  >
                    {user?.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[var(--color-accent-light)]"
                      >
                        <ShieldCheck size={15} style={{ color: 'var(--color-accent-text)' }} /> Admin Panel
                      </Link>
                    )}
                    <Link
                      to="/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[var(--color-accent-light)]"
                    >
                      <Settings size={15} style={{ color: 'var(--color-accent-text)' }} /> Settings
                    </Link>
                    <hr className="my-1 border-[var(--color-border)]" />
                    <button
                      data-testid="signout-btn"
                      onClick={signOut}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[var(--color-error-light,#fde8e8)] w-full text-left text-[var(--color-error)]"
                    >
                      <LogOut size={15} /> Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            className="ng-icon-btn p-2 rounded-full lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            data-testid="navbar-hamburger"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile dropdown panel */}
        {mobileOpen && (
          <div
            className="navbar-mobile-panel absolute left-0 right-0 top-full lg:hidden px-4 pt-2 pb-5 z-50 overflow-y-auto overscroll-contain"
            style={{ maxHeight: 'calc(100dvh - var(--navbar-h, 4rem))' }}
          >
            <nav className="flex flex-col gap-1">
              {links.map(({ to, label }) => {
                const certMode = location.search.includes('cert=1');
                const active = to === '/' ? location.pathname === '/'
                  : certMode && to === '/test' ? false
                  : certMode && to === '/certificate' ? true
                  : location.pathname.startsWith(to);
                if (to === '/practice') {
                  const englishActive = location.pathname.startsWith('/practice') && !location.pathname.startsWith('/urdu-practice');
                  return (
                    <React.Fragment key={to}>
                      <Link
                        to="/practice"
                        onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)}
                        onFocus={(event) => preloadRoute(event.currentTarget.pathname)}
                        className={`navbar-mobile-link${englishActive ? ' navbar-mobile-link-active' : ''}`}
                        onClick={() => setMobileOpen(false)}
                      >
                        English Practice
                        <span aria-hidden="true">›</span>
                      </Link>
                      <Link
                        to="/urdu-practice"
                        onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)}
                        onFocus={(event) => preloadRoute(event.currentTarget.pathname)}
                        className={`navbar-mobile-link${location.pathname.startsWith('/urdu-practice') ? ' navbar-mobile-link-active' : ''}`}
                        onClick={() => setMobileOpen(false)}
                      >
                        Urdu Practice
                        <span aria-hidden="true">›</span>
                      </Link>
                    </React.Fragment>
                  );
                }
                if (to === '/lessons') {
                  const englishActive = location.pathname.startsWith('/lessons');
                  return (
                    <React.Fragment key={to}>
                      <Link
                        to="/lessons"
                        onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)}
                        onFocus={(event) => preloadRoute(event.currentTarget.pathname)}
                        className={`navbar-mobile-link${englishActive ? ' navbar-mobile-link-active' : ''}`}
                        onClick={() => setMobileOpen(false)}
                      >
                        Learn English
                        <span aria-hidden="true">›</span>
                      </Link>
                      <Link
                        to="/urdu-lessons"
                        onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)}
                        onFocus={(event) => preloadRoute(event.currentTarget.pathname)}
                        className={`navbar-mobile-link${location.pathname.startsWith('/urdu-lessons') ? ' navbar-mobile-link-active' : ''}`}
                        onClick={() => setMobileOpen(false)}
                      >
                        Learn Urdu
                        <span aria-hidden="true">›</span>
                      </Link>
                    </React.Fragment>
                  );
                }
                return (
                  <Link
                    key={to}
                    to={to}
                    onMouseEnter={(event) => preloadRoute(event.currentTarget.pathname)}
                    onFocus={(event) => preloadRoute(event.currentTarget.pathname)}
                    className={`navbar-mobile-link${active ? ' navbar-mobile-link-active' : ''}`}
                  >
                    {label}
                    <span aria-hidden="true">›</span>
                  </Link>
                );
              })}
              <Link
                to="/challenge"
                className={`navbar-mobile-link${location.pathname.startsWith('/challenge') ? ' navbar-mobile-link-active' : ''}`}
              >
                Typing Challenge
                <span aria-hidden="true">›</span>
              </Link>
              <div className="mt-2 border-t border-white/15 pt-2">
                <span className="px-3 py-1 text-xs font-bold uppercase tracking-wide text-white/70">Resources</span>
                {RESOURCE_PAGE_LINKS.map(({ label, href, locked, statusMessage }) => locked ? (
                  <span key={href} className="relative">
                    <button type="button" aria-disabled="true" aria-label={`${label}, ${statusMessage ?? 'Coming Soon'}`} title={statusMessage ?? 'Coming Soon'} onClick={() => setMobileResourceNotice(href)} className="navbar-mobile-link flex w-full cursor-not-allowed items-center justify-between opacity-60">
                      <span>{label}</span><span className="flex items-center gap-2"><Lock size={14} aria-hidden="true" /><span className="text-[0.6rem] font-bold">Coming Soon</span></span>
                    </button>
                    {mobileResourceNotice === href && <span role="status" className="ml-3 block px-3 pb-2 text-xs text-white/70">{statusMessage ?? 'Coming Soon'}</span>}
                  </span>
                ) : (
                  <Link key={href} to={href} className={`navbar-mobile-link${location.pathname.startsWith(href) ? ' navbar-mobile-link-active' : ''}`}>
                    {label}<span aria-hidden="true">›</span>
                  </Link>
                ))}
              </div>
              {isAuthenticated && (
                <>
                  <Link
                    to="/progress"
                    className={`navbar-mobile-link${location.pathname === '/progress' ? ' navbar-mobile-link-active' : ''}`}
                  >
                    Progress
                    <span aria-hidden="true">›</span>
                  </Link>
                  <Link
                    to="/progress/achievements"
                    className={`navbar-mobile-link${location.pathname.startsWith('/progress/achievements') ? ' navbar-mobile-link-active' : ''}`}
                  >
                    Achievements
                    <span aria-hidden="true">›</span>
                  </Link>
                  <Link
                    to="/settings"
                    className={`navbar-mobile-link${location.pathname === '/settings' ? ' navbar-mobile-link-active' : ''}`}
                  >
                    Settings
                    <span aria-hidden="true">›</span>
                  </Link>
                </>
              )}
            </nav>
            {guest && (
              <>
                <hr className="my-4 border-white/20" />
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="btn btn-sm gpill-signin justify-center">Sign in</Link>
                  <Link to="/register" className="btn btn-sm gpill-start justify-center">Get Started</Link>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}








