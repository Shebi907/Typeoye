import { Skeleton } from './Skeleton';

/** Visible loading state shown inside the app shell while a lazy route chunk
 *  is being fetched. Keep it visible from the first suspended frame so the
 *  shared footer is never the only visible content during navigation. */
export function PageLoader() {
  return (
    <main
      className="page-fill flex-1 w-full max-w-5xl mx-auto px-4 py-8 sm:px-6"
      role="status"
      aria-label="Loading page"
      aria-busy="true"
    >
      <div className="space-y-8">
        <header className="space-y-3">
          <Skeleton width="min(20rem, 70%)" height="2rem" />
          <Skeleton width="min(32rem, 90%)" height="0.9rem" />
          <Skeleton width="min(26rem, 78%)" height="0.9rem" />
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {['w-full', 'hidden sm:block', 'hidden lg:block'].map((className, index) => (
            <div key={index} className={`card space-y-4 p-5 ${className}`}>
              <Skeleton width="2.75rem" height="2.75rem" rounded />
              <Skeleton width={`${index === 1 ? 58 : 72}%`} height="1.1rem" />
              <Skeleton width="100%" height="0.75rem" />
              <Skeleton width="82%" height="0.75rem" />
              <Skeleton width="6rem" height="2.25rem" rounded />
            </div>
          ))}
        </section>

        <div className="space-y-3" aria-hidden="true">
          <Skeleton width="42%" height="1rem" />
          <Skeleton width="100%" height="0.75rem" />
          <Skeleton width="88%" height="0.75rem" />
          <Skeleton width="65%" height="0.75rem" />
        </div>
      </div>
    </main>
  );
}
