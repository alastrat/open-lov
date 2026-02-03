'use client';

import Link from 'next/link';
import type { HeroProps } from '@/types/store-spec';
import { cn } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  props: HeroProps;
  className?: string;
}

export function Hero({ props, className }: HeroSectionProps) {
  const {
    title,
    subtitle,
    backgroundImage: rawBackgroundImage,
    backgroundVideo,
    ctaText,
    ctaUrl,
    secondaryCtaText,
    secondaryCtaUrl,
    alignment = 'center',
    overlay = true,
    overlayOpacity = 0.5,
    height = 'large',
  } = props;

  // Only use background image if it's a valid absolute URL
  const backgroundImage = rawBackgroundImage && rawBackgroundImage.startsWith('http')
    ? rawBackgroundImage
    : undefined;

  // Use gradient background when no valid image
  const hasBackground = backgroundImage || backgroundVideo;
  const useGradient = !hasBackground;

  const heightClasses = {
    small: 'min-h-[40vh]',
    medium: 'min-h-[60vh]',
    large: 'min-h-[80vh]',
    full: 'min-h-screen',
  };

  const alignmentClasses = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  };

  return (
    <section
      className={cn(
        'relative flex flex-col justify-center',
        heightClasses[height],
        className
      )}
    >
      {/* Gradient Background (when no image/video) */}
      {useGradient && (
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
          }}
        />
      )}

      {/* Background Image */}
      {backgroundImage && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
      )}

      {/* Background Video */}
      {backgroundVideo && (
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={backgroundVideo} type="video/mp4" />
        </video>
      )}

      {/* Overlay */}
      {(overlay && hasBackground) && (
        <div
          className="absolute inset-0 bg-black"
          style={{ opacity: overlayOpacity }}
        />
      )}

      {/* Content */}
      <div
        className={cn(
          'relative z-10 container mx-auto px-4 sm:px-6 lg:px-8',
          'flex flex-col',
          alignmentClasses[alignment]
        )}
      >
        <div className="max-w-3xl">
          {/* Title */}
          <h1
            className={cn(
              'text-4xl sm:text-5xl md:text-6xl font-bold',
              'font-[var(--font-heading)]',
              // White text for backgrounds (gradient, image, or video)
              'text-white'
            )}
          >
            {title}
          </h1>

          {/* Subtitle */}
          {subtitle && (
            <p
              className={cn(
                'mt-4 text-lg sm:text-xl max-w-2xl',
                'text-white/90'
              )}
            >
              {subtitle}
            </p>
          )}

          {/* CTA Buttons */}
          {(ctaText || secondaryCtaText) && (
            <div
              className={cn(
                'mt-8 flex flex-wrap gap-4',
                alignment === 'center' && 'justify-center',
                alignment === 'right' && 'justify-end'
              )}
            >
              {ctaText && ctaUrl && (
                <Link
                  href={ctaUrl}
                  className={cn(
                    'inline-flex items-center gap-2 px-6 py-3',
                    'bg-[var(--color-primary)] text-white',
                    'rounded-[var(--radius)] font-medium',
                    'hover:opacity-90 transition-opacity'
                  )}
                >
                  {ctaText}
                  <ArrowRight size={18} />
                </Link>
              )}

              {secondaryCtaText && secondaryCtaUrl && (
                <Link
                  href={secondaryCtaUrl}
                  className={cn(
                    'inline-flex items-center gap-2 px-6 py-3',
                    'border-2 rounded-[var(--radius)] font-medium',
                    'transition-colors',
                    'border-white text-white hover:bg-white/10'
                  )}
                >
                  {secondaryCtaText}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
