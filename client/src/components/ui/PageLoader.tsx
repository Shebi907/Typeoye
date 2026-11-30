import { Spinner } from './Spinner';

/** Centered loading indicator shown while a lazily-loaded route chunk is
 *  being fetched. Rendered inside the app shell (below the navbar), so
 *  navigation never flashes a blank full screen. */
export function PageLoader() {
  return (
    <div className="grid min-h-[40vh] flex-1 place-items-center" role="status" aria-label="Loading page">
      <Spinner size="lg" />
    </div>
  );
}
