'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import { HeaderSettings } from '../settings/HeaderSettings';

export interface NavItem {
    label: string;
    href: string;
}

export interface HeaderProps {
    logo?: string;
    logoText?: string;
    navItems?: NavItem[];
    showCart?: boolean;
    style?: {
        backgroundColor?: string;
        textColor?: string;
        padding?: number;
    };
}

export const Header: UserComponent<HeaderProps> = ({
    logo = '',
    logoText = 'Store Name',
    navItems = [
        { label: 'Home', href: '#' },
        { label: 'Products', href: '#products' },
        { label: 'About', href: '#about' },
        { label: 'Contact', href: '#contact' },
    ],
    showCart = true,
    style = {},
}) => {
    const {
        connectors: { connect, drag },
        selected,
    } = useNode((state) => ({
        selected: state.events.selected,
    }));

    const refCallback = useCallback(
        (ref: HTMLElement | null) => {
            if (ref) {
                connect(drag(ref));
            }
        },
        [connect, drag]
    );

    const {
        backgroundColor = '#1f2937',
        textColor = '#ffffff',
        padding = 16,
    } = style;

    return (
        <header
            ref={refCallback}
            style={{
                backgroundColor,
                color: textColor,
                padding: `${padding}px ${padding * 2}px`,
                outline: selected ? '2px solid #8b5cf6' : 'none',
            }}
            className="flex items-center justify-between"
        >
            {/* Logo */}
            <div className="flex items-center gap-3">
                {logo ? (
                    <img src={logo} alt={logoText} className="h-8 w-auto" />
                ) : (
                    <span className="text-xl font-bold">{logoText}</span>
                )}
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-6">
                {navItems.map((item, index) => (
                    <a
                        key={index}
                        href={item.href}
                        className="text-sm hover:opacity-80 transition-opacity"
                        style={{ color: textColor }}
                    >
                        {item.label}
                    </a>
                ))}
            </nav>

            {/* Cart Icon */}
            {showCart && (
                <div className="flex items-center gap-4">
                    <button className="p-2 hover:opacity-80 transition-opacity">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </button>
                </div>
            )}
        </header>
    );
};

Header.craft = {
    displayName: 'Header',
    props: {
        logo: '',
        logoText: 'Store Name',
        navItems: [
            { label: 'Home', href: '#' },
            { label: 'Products', href: '#products' },
            { label: 'About', href: '#about' },
            { label: 'Contact', href: '#contact' },
        ],
        showCart: true,
        style: {
            backgroundColor: '#1f2937',
            textColor: '#ffffff',
            padding: 16,
        },
    },
    related: {
        settings: HeaderSettings,
    },
};
