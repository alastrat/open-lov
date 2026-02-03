'use client';

import { useState } from 'react';
import type { NewsletterProps } from '@/types/store-spec';
import { cn } from '@/lib/utils';
import { Mail, ArrowRight, Check, Loader2 } from 'lucide-react';

interface NewsletterSectionProps {
  props: NewsletterProps;
  className?: string;
}

export function Newsletter({ props, className }: NewsletterSectionProps) {
  const {
    title,
    subtitle,
    placeholder = 'Enter your email',
    buttonText = 'Subscribe',
    backgroundColor,
  } = props;

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) return;

    setStatus('loading');

    try {
      // Simulate API call - replace with actual newsletter signup
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setStatus('success');
      setMessage('Thank you for subscribing!');
      setEmail('');

      // Reset after 3 seconds
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
    } catch (error) {
      setStatus('error');
      setMessage('Something went wrong. Please try again.');
    }
  };

  return (
    <section
      className={cn(
        'py-[var(--spacing-section)] px-4 sm:px-6 lg:px-8',
        className
      )}
      style={backgroundColor ? { backgroundColor } : undefined}
    >
      <div className="max-w-3xl mx-auto text-center">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] mb-6">
          <Mail size={24} />
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-text)]">
          {title}
        </h2>

        {/* Subtitle */}
        {subtitle && (
          <p className="mt-2 text-[var(--color-text-muted)] max-w-xl mx-auto">
            {subtitle}
          </p>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8">
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={placeholder}
              required
              disabled={status === 'loading'}
              className={cn(
                'flex-1 px-4 py-3',
                'border border-[var(--color-border)] rounded-[var(--radius)]',
                'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            />

            <button
              type="submit"
              disabled={status === 'loading' || status === 'success'}
              className={cn(
                'inline-flex items-center justify-center gap-2 px-6 py-3',
                'rounded-[var(--radius)] font-medium',
                'transition-all duration-200',
                'disabled:cursor-not-allowed',
                status === 'success'
                  ? 'bg-green-600 text-white'
                  : 'bg-[var(--color-primary)] text-white hover:opacity-90'
              )}
            >
              {status === 'loading' ? (
                <Loader2 size={18} className="animate-spin" />
              ) : status === 'success' ? (
                <>
                  <Check size={18} />
                  Subscribed
                </>
              ) : (
                <>
                  {buttonText}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          {/* Status Message */}
          {message && (
            <p
              className={cn(
                'mt-3 text-sm',
                status === 'success' && 'text-green-600',
                status === 'error' && 'text-red-600'
              )}
            >
              {message}
            </p>
          )}
        </form>

        {/* Privacy note */}
        <p className="mt-4 text-xs text-[var(--color-text-muted)]">
          By subscribing, you agree to our Privacy Policy and consent to receive updates.
        </p>
      </div>
    </section>
  );
}
