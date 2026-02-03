'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useNavigation, useStore } from '@/providers/StoreSpecProvider';
import { cn } from '@/lib/utils';
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
} from 'lucide-react';

interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  const store = useStore();
  const navigation = useNavigation();
  const { footer } = navigation;

  const getSocialIcon = (platform: string) => {
    const icons: Record<string, React.ReactNode> = {
      facebook: <Facebook size={20} />,
      twitter: <Twitter size={20} />,
      instagram: <Instagram size={20} />,
      linkedin: <Linkedin size={20} />,
      youtube: <Youtube size={20} />,
    };
    return icons[platform] || null;
  };

  return (
    <footer
      className={cn(
        'bg-[var(--color-surface)] border-t border-[var(--color-border)]',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            {/* Logo */}
            <Link href="/" className="inline-block mb-4">
              {store.logo ? (
                <Image
                  src={store.logo.url}
                  alt={store.logo.alt || store.name}
                  width={120}
                  height={40}
                  className="h-8 w-auto"
                />
              ) : (
                <span className="text-xl font-bold text-[var(--color-text)]">
                  {store.name}
                </span>
              )}
            </Link>

            {/* Description */}
            {store.description && (
              <p className="text-[var(--color-text-muted)] text-sm mb-4 max-w-sm">
                {store.description}
              </p>
            )}

            {/* Social Links */}
            {footer.showSocial && footer.socialLinks && footer.socialLinks.length > 0 && (
              <div className="flex items-center gap-4">
                {footer.socialLinks.map((social) => (
                  <a
                    key={social.platform}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"
                    aria-label={social.platform}
                  >
                    {getSocialIcon(social.platform)}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link Columns */}
          {footer.columns.map((column) => (
            <div key={column.title}>
              <h3 className="font-semibold text-[var(--color-text)] mb-4">
                {column.title}
              </h3>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        {footer.showNewsletter && (
          <div className="mt-12 pt-8 border-t border-[var(--color-border)]">
            <div className="max-w-md">
              <h3 className="font-semibold text-[var(--color-text)] mb-2">
                Subscribe to our newsletter
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] mb-4">
                Get the latest updates, promotions, and exclusive offers.
              </p>
              <NewsletterForm />
            </div>
          </div>
        )}

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[var(--color-border)] flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-[var(--color-text-muted)]">
            {footer.copyright}
          </p>

          {/* Payment Icons (placeholder) */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--color-text-muted)]">
              Secure payments
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Newsletter Form component
function NewsletterForm() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Newsletter signup logic would go here
    alert('Newsletter signup - implement with your email provider');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="email"
        placeholder="Enter your email"
        required
        className="flex-1 px-4 py-2 border border-[var(--color-border)] rounded-[var(--radius)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
      />
      <button
        type="submit"
        className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-[var(--radius)] font-medium hover:opacity-90 transition-opacity"
      >
        Subscribe
      </button>
    </form>
  );
}
