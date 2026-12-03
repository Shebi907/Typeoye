/** Start downloading a route's lazy chunk when navigation intent is clear. */
export function preloadRoute(path: string): void {
  const routePath = path.split(/[?#]/, 1)[0].replace(/\/$/, '') || '/';
  let load: (() => Promise<unknown>) | undefined;

  if (routePath === '/') load = () => import('../pages/Landing');
  else if (routePath === '/test') load = () => import('../pages/TestMode');
  else if (routePath === '/certificate') load = () => import('../pages/CertificatePage');
  else if (routePath === '/practice') load = () => import('../pages/Practice');
  else if (/^\/practice\/[^/]+\/session$/.test(routePath)) load = () => import('../pages/PracticeSession');
  else if (/^\/practice\/[^/]+$/.test(routePath)) load = () => import('../pages/PracticeSetup');
  else if (routePath === '/urdu-typing-test/setup') load = () => import('../pages/UrduTypingTestSetup');
  else if (routePath === '/urdu-typing-test') load = () => import('../pages/UrduTypingTest');
  else if (routePath === '/urdu-practice') load = () => import('../pages/UrduPractice');
  else if (/^\/urdu-practice\/[^/]+\/session$/.test(routePath)) load = () => import('../pages/UrduPracticeSession');
  else if (/^\/urdu-practice\/[^/]+$/.test(routePath)) load = () => import('../pages/UrduPracticeSetup');
  else if (routePath === '/lessons') load = () => import('../pages/Learn');
  else if (/^\/lessons\/[^/]+$/.test(routePath)) load = () => import('../pages/LessonPlayer');
  else if (routePath === '/urdu-lessons') load = () => import('../pages/UrduLearn');
  else if (/^\/urdu-lessons\/[^/]+$/.test(routePath)) load = () => import('../pages/UrduLessonPlayer');
  else if (routePath === '/games') load = () => import('../pages/Games');
  else if (routePath === '/challenge' || /^\/challenge\/[^/]+$/.test(routePath)) load = () => import('../pages/Challenge');
  else if (routePath === '/leaderboard') load = () => import('../pages/Leaderboard');
  else if (routePath === '/blog') load = () => import('../pages/Blog');
  else if (/^\/blog\/[^/]+$/.test(routePath)) load = () => import('../pages/BlogPost');
  else if (routePath.startsWith('/resources/')) load = () => import('../pages/Resources');
  else if (routePath === '/progress' || /^\/progress\/(test|practice|learn|achievements)$/.test(routePath)) {
    load = () => import('../pages/Progress');
  } else if (routePath === '/progress/urdu' || /^\/progress\/urdu\/(test|practice|learn|achievements)$/.test(routePath)) {
    load = () => import('../pages/UrduProgress');
  } else if (routePath === '/analytics') load = () => import('../pages/Analytics');
  else if (routePath === '/settings') load = () => import('../pages/Settings');
  else if (routePath === '/certificates') load = () => import('../pages/MyCertificates');
  else if (/^\/profile\/[^/]+$/.test(routePath)) load = () => import('../pages/Profile');
  else if (routePath === '/login') load = () => import('../pages/auth/Login');
  else if (routePath === '/register') load = () => import('../pages/auth/Register');

  if (load) void load().catch(() => undefined);
}
