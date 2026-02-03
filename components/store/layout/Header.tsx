'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useStoreSpec, useNavigation, useStore } from '@/providers/StoreSpecProvider';
import { useCart } from '@/providers/CartProvider';
import { cn } from '@/lib/utils';
import { Search, ShoppingBag, User, Menu, X } from 'lucide-react';

interface HeaderProps {
  className?: string;
  transparent?: boolean;
}

export function Header({ className, transparent = false }: HeaderProps) {
  const store = useStore();
  const navigation = useNavigation();
  const { itemCount, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const { header } = navigation;

  return (
    <header
      className={cn(
        'sticky top-0 z-50',
        transparent
          ? 'bg-transparent'
          : 'bg-[var(--color-background)] border-b border-[var(--color-border)]',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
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

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {header.links.map((link) => (
              <NavLink key={link.href} link={link} />
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Search */}
            {header.showSearch && (
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                aria-label="Search"
              >
                <Search size={20} />
              </button>
            )}

            {/* Account */}
            {header.showAccount && (
              <Link
                href="/account"
                className="hidden sm:block p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                aria-label="Account"
              >
                <User size={20} />
              </Link>
            )}

            {/* Cart */}
            {header.showCart && (
              <button
                onClick={openCart}
                className="relative p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                aria-label={`Cart (${itemCount} items)`}
              >
                <ShoppingBag size={20} />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs font-bold text-white bg-[var(--color-primary)] rounded-full">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Search Bar (expandable) */}
        {searchOpen && (
          <div className="py-4 border-t border-[var(--color-border)]">
            <SearchInput onClose={() => setSearchOpen(false)} />
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <MobileMenu
          links={header.links}
          onClose={() => setMobileMenuOpen(false)}
        />
      )}
    </header>
  );
}

// Nav Link component
interface NavLinkProps {
  link: { label: string; href: string; children?: { label: string; href: string }[] };
}

function NavLink({ link }: NavLinkProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (link.children && link.children.length > 0) {
    return (
      <div
        className="relative"
        onMouseEnter={() => setDropdownOpen(true)}
        onMouseLeave={() => setDropdownOpen(false)}
      >
        <button className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] font-medium transition-colors">
          {link.label}
        </button>

        {dropdownOpen && (
          <div className="absolute top-full left-0 mt-2 w-48 bg-[var(--color-background)] border border-[var(--color-border)] rounded-[var(--radius)] shadow-lg py-2">
            {link.children.map((child) => (
              <Link
                key={child.href}
                href={child.href}
                className="block px-4 py-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-gray-50"
              >
                {child.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={link.href}
      className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] font-medium transition-colors"
    >
      {link.label}
    </Link>
  );
}

// Search Input component
function SearchInput({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(query)}`;
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products..."
        autoFocus
        className="w-full px-4 py-2 pl-10 border border-[var(--color-border)] rounded-[var(--radius)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
      />
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
      />
    </form>
  );
}

// Mobile Menu component
interface MobileMenuProps {
  links: { label: string; href: string; children?: { label: string; href: string }[] }[];
  onClose: () => void;
}

function MobileMenu({ links, onClose }: MobileMenuProps) {
  return (
    <div className="md:hidden absolute top-full left-0 right-0 bg-[var(--color-background)] border-b border-[var(--color-border)] shadow-lg">
      <nav className="py-4">
        {links.map((link) => (
          <div key={link.href}>
            <Link
              href={link.href}
              onClick={onClose}
              className="block px-4 py-3 text-[var(--color-text)] font-medium hover:bg-gray-50"
            >
              {link.label}
            </Link>
            {link.children && (
              <div className="pl-4">
                {link.children.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={onClose}
                    className="block px-4 py-2 text-sm text-[var(--color-text-muted)] hover:bg-gray-50"
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  );
}
