'use client';

import { cn } from '@/lib/utils';
import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  className,
  disabled = false,
}: QuantitySelectorProps) {
  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10);
    if (!isNaN(newValue) && newValue >= min && newValue <= max) {
      onChange(newValue);
    }
  };

  const sizeClasses = {
    sm: {
      container: 'h-8',
      button: 'w-8 h-8',
      input: 'w-10 text-sm',
      icon: 14,
    },
    md: {
      container: 'h-10',
      button: 'w-10 h-10',
      input: 'w-12 text-base',
      icon: 16,
    },
    lg: {
      container: 'h-12',
      button: 'w-12 h-12',
      input: 'w-14 text-lg',
      icon: 18,
    },
  };

  const sizes = sizeClasses[size];

  return (
    <div
      className={cn(
        'inline-flex items-center border border-[var(--color-border)] rounded-[var(--radius)]',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      <button
        onClick={handleDecrement}
        disabled={disabled || value <= min}
        className={cn(
          'flex items-center justify-center',
          'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
          'hover:bg-gray-100',
          'transition-colors',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'rounded-l-[var(--radius-sm)]',
          sizes.button
        )}
        aria-label="Decrease quantity"
      >
        <Minus size={sizes.icon} />
      </button>

      <input
        type="number"
        value={value}
        onChange={handleInputChange}
        disabled={disabled}
        min={min}
        max={max}
        className={cn(
          'text-center font-medium',
          'border-x border-[var(--color-border)]',
          'focus:outline-none focus:ring-0',
          'bg-transparent',
          '[appearance:textfield]',
          '[&::-webkit-outer-spin-button]:appearance-none',
          '[&::-webkit-inner-spin-button]:appearance-none',
          sizes.input,
          sizes.container
        )}
        aria-label="Quantity"
      />

      <button
        onClick={handleIncrement}
        disabled={disabled || value >= max}
        className={cn(
          'flex items-center justify-center',
          'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
          'hover:bg-gray-100',
          'transition-colors',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'rounded-r-[var(--radius-sm)]',
          sizes.button
        )}
        aria-label="Increase quantity"
      >
        <Plus size={sizes.icon} />
      </button>
    </div>
  );
}
