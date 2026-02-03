'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { BannerProps } from '@/types/store-spec';
import { cn } from '@/lib/utils';
import { X, ArrowRight } from 'lucide-react';

interface BannerSectionProps {
  props: BannerProps;
  className?: string;
}

export function Banner({ props, className }: BannerSectionProps) {
  const {
    text,
    link,
    backgroundColor,
    textColor,
    dismissible = false,
  } = props;

  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const content = (
    <span className="flex items-center gap-2">
      {text}
      {link && <ArrowRight size={16} className="flex-shrink-0" />}
    </span>
  );

  return (
    <div
      className={cn(
        'py-3 px-4 text-center text-sm font-medium',
        className
      )}
      style={{
        backgroundColor: backgroundColor || 'var(--color-primary)',
        color: textColor || '#ffffff',
      }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
        {link ? (
          <Link
            href={link}
            className="hover:underline underline-offset-2 transition-all"
          >
            {content}
          </Link>
        ) : (
          <span>{content}</span>
        )}

        {dismissible && (
          <button
            onClick={() => setDismissed(true)}
            className="flex-shrink-0 p-1 rounded-full hover:bg-white/10 transition-colors"
            aria-label="Dismiss banner"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
