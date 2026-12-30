import React from 'react';

interface StickyReferenceSectionProps {
  /** Pinned header/reference content (word bank, passage box, option pool, etc.) */
  reference: React.ReactNode;
  /** Scrollable exercise items underneath the sticky reference */
  children: React.ReactNode;
  /** Optional wrapper class */
  className?: string;
  /** Optional sticky container class override */
  stickyClassName?: string;
}

/**
 * Keeps a reference box (word bank, passage bank, or audio bar) cleanly pinned
 * at the top of a scrollable slide/panel while the learner works through items below.
 */
export const StickyReferenceSection: React.FC<StickyReferenceSectionProps> = ({
  reference,
  children,
  className = '',
  stickyClassName = '',
}) => {
  return (
    <div data-sticky-reference-section="true" className={`relative ${className}`}>
      <div
        className={`sticky top-0 z-10 -mx-1 px-1 pb-2 pt-0.5 bg-white/95 dark:bg-[#141C24]/95 backdrop-blur-sm ${stickyClassName}`}
      >
        {reference}
      </div>
      <div>{children}</div>
    </div>
  );
};
