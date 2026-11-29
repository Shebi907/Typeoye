import { Link } from 'react-router-dom';
import { Home, Keyboard, Newspaper } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';

/**
 * 404 — Page Not Found.
 *
 * Rendered by the top-level catch-all route in App.tsx for any URL that does
 * not match a real page (typos, old bookmarks, removed pages). It lives inside
 * the shared AppLayout, so the navbar and footer stay visible and the visitor
 * can navigate away instead of being bounced to the sign-in page.
 */
export default function NotFound() {
  useSeo({
    title: 'Page Not Found | Typeoye',
    description: 'The page you are looking for does not exist or may have been moved. Head back to Typeoye to keep practising your typing.',
    robots: 'noindex, nofollow',
  });

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
      <section className="mx-auto max-w-2xl py-10 text-center sm:py-16">
        <p
          className="text-7xl font-black tracking-tight sm:text-8xl"
          style={{
            background: 'linear-gradient(135deg, #4361EE 0%, #7C3AED 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          404
        </p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl" style={{ color: 'var(--color-text-primary)' }}>
          Page Not Found
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          The page you are looking for doesn&apos;t exist or may have been moved. Check the address for typos, or use one of these links to keep going.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            style={{
              background: 'linear-gradient(135deg, #4361EE 0%, #7C3AED 100%)',
              boxShadow: '0 8px 20px -6px rgba(67, 97, 238, 0.5)',
            }}
          >
            <Home size={17} /> Go to Homepage
          </Link>
          <Link
            to="/test"
            className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition hover:opacity-80"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
          >
            <Keyboard size={17} /> Take a Typing Test
          </Link>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition hover:opacity-80"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
          >
            <Newspaper size={17} /> Read the Blog
          </Link>
        </div>
      </section>
    </main>
  );
}
