'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import type { ButtonProps } from '@/types/craftjs-types';
import { ButtonSettings } from '../settings/ButtonSettings';

const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700',
    outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50',
} as const;

const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
} as const;

export const Button: UserComponent<ButtonProps> = ({
    text,
    variant = 'primary',
    href,
    size = 'md',
    style = {},
    className = '',
}) => {
    const { connectors: { connect, drag }, selected, hovered } = useNode((node) => ({
        selected: node.events.selected,
        hovered: node.events.hovered,
    }));

    const inlineStyle: React.CSSProperties = {
        backgroundColor: style.backgroundColor,
        color: style.color,
        borderRadius: style.borderRadius ? `${style.borderRadius}px` : undefined,
        borderColor: style.borderColor,
    };

    const baseClasses = `
    inline-flex items-center justify-center font-medium rounded-lg
    transition-colors cursor-pointer
    ${variantClasses[variant]}
    ${sizeClasses[size]}
    ${className}
    ${selected ? 'ring-2 ring-blue-500 ring-offset-2' : ''}
    ${hovered && !selected ? 'ring-1 ring-blue-300 ring-offset-1' : ''}
  `;

    const Component = href ? 'a' : 'button';

    const setRef = useCallback((ref: HTMLElement | null) => {
        if (ref) connect(drag(ref));
    }, [connect, drag]);

    return (
        <Component
            ref={setRef as any}
            href={href}
            style={inlineStyle}
            className={baseClasses}
            onClick={(e) => e.preventDefault()} // Prevent navigation in editor
        >
            {text}
        </Component>
    );
};

Button.craft = {
    displayName: 'Button',
    props: {
        text: 'Click me',
        variant: 'primary',
        size: 'md',
        href: '',
        style: {
            borderRadius: 8,
        },
    },
    related: {
        settings: ButtonSettings,
    },
};
