import { useEffect, useState } from 'react';
import { Spinner } from './Spinner';

/** Centered loading indicator shown while a lazily-loaded route chunk is
 *  being fetched. Rendered inside the app shell (below the navbar), so
 *  navigation never flashes a blank full screen.
 *
 *  The spinner only appears if the chunk takes longer than ~300ms to
 *  arrive — fast loads (the common case once chunks are cached or
 *  prefetched) complete without any spinner flash at all. The reserved
 *  space stays in place either way, so the layout never jumps. */
export function PageLoader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setShow(true), 300);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="grid min-h-[40vh] flex-1 place-items-center" role="status" aria-label="Loading page">
      {show ? <Spinner size="lg" /> : null}
    </div>
  );
}
