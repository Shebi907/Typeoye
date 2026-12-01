import React, { useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../utils/cn';
import { IconBadge } from '../ui/IconBadge';

interface PageWrapperProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  /** Optional Urdu (Nastaliq) heading shown on the right of the title row. */
  titleUrdu?: string;
  className?: string;
  fullWidth?: boolean;
  /** Skip rendering the visible heading block (keeps the document title). */
  noHeader?: boolean;
  /** Optional icon rendered in a gradient badge next to the page title. */
  icon?: LucideIcon;
  /** Let route-level SEO metadata own the document title. */
  manageTitle?: boolean;
  /** Decorative corner dot-grid for prominent header sections (not typing screens). */
  dotGrid?: boolean;
  /** Left-align the header description to the title instead of centering the capped block. */
  descriptionAlignLeft?: boolean;
  /** Use tighter title spacing on compact resource index pages. */
  compactHeader?: boolean;
}

export function PageWrapper({
  children,
  title,
  description,
  titleUrdu,
  className,
  fullWidth = false,
  noHeader = false,
  icon: Icon,
  manageTitle = true,
  dotGrid = false,
  descriptionAlignLeft = false,
  compactHeader = false,
}: PageWrapperProps) {
  useEffect(() => {
    if (!manageTitle) return;
    if (title) {
      document.title = `${title} — Typeoye`;
    } else {
      document.title = 'Typeoye — Master the Keyboard';
    }
  }, [title, manageTitle]);

  return (
    <main
      className={cn(
        'page-fill flex-1 py-8 px-4 sm:px-6',
        !fullWidth && 'max-w-5xl mx-auto w-full',
        className
      )}
    >
      {(title || description) && !noHeader && (
        <div className={cn('relative flex flex-wrap items-start gap-3 sm:gap-4', compactHeader ? 'mb-5 sm:mb-6' : 'mb-8')}>
          {dotGrid && <span className="dot-grid dot-grid-tr" aria-hidden="true" />}
          {Icon && <IconBadge icon={Icon} size={44} className="mt-0.5 shrink-0" />}
          <div className="flex min-w-0 flex-1 flex-col items-start">
            {title && (
              <h1 className={cn('font-bold', compactHeader ? 'text-xl sm:text-2xl' : 'text-2xl')} style={{ color: 'var(--color-text-primary)' }}>
                {title}
              </h1>
            )}
            {description && (
              <p
                className="readable-text mt-1 text-sm"
                style={
                  descriptionAlignLeft
                    ? { color: 'var(--color-text-secondary)', marginInline: 0 }
                    : { color: 'var(--color-text-secondary)' }
                }
              >
                {description}
              </p>
            )}
          </div>
          {titleUrdu && (
            <p
              dir="rtl"
              lang="ur"
              data-testid="page-title-urdu"
              className="font-urdu text-2xl font-bold leading-[1.9] text-right max-sm:w-full sm:shrink-0"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {titleUrdu}
            </p>
          )}
        </div>
      )}
      {children}
    </main>
  );
}
