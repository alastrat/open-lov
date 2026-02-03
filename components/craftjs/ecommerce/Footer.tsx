'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import { FooterSettings } from '../settings/FooterSettings';

export interface FooterColumn {
    title: string;
    links: { label: string; href: string }[];
}

export interface SocialLink {
    platform: 'facebook' | 'twitter' | 'instagram' | 'linkedin';
    href: string;
}

export interface FooterProps {
    columns?: FooterColumn[];
    copyright?: string;
    socialLinks?: SocialLink[];
    style?: {
        backgroundColor?: string;
        textColor?: string;
        padding?: number;
    };
}

export const Footer: UserComponent<FooterProps> = ({
    columns = [
        {
            title: 'Shop',
            links: [
                { label: 'All Products', href: '#' },
                { label: 'New Arrivals', href: '#' },
                { label: 'Sale', href: '#' },
            ],
        },
        {
            title: 'Company',
            links: [
                { label: 'About Us', href: '#' },
                { label: 'Contact', href: '#' },
                { label: 'Careers', href: '#' },
            ],
        },
        {
            title: 'Support',
            links: [
                { label: 'FAQ', href: '#' },
                { label: 'Shipping', href: '#' },
                { label: 'Returns', href: '#' },
            ],
        },
    ],
    copyright = '© 2024 Store Name. All rights reserved.',
    socialLinks = [
        { platform: 'facebook', href: '#' },
        { platform: 'twitter', href: '#' },
        { platform: 'instagram', href: '#' },
    ],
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
        backgroundColor = '#111827',
        textColor = '#9ca3af',
        padding = 48,
    } = style;

    const SocialIcon = ({ platform }: { platform: string }) => {
        switch (platform) {
            case 'facebook':
                return <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />;
            case 'twitter':
                return <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />;
            case 'instagram':
                return <><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></>;
            case 'linkedin':
                return <><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>;
            default:
                return null;
        }
    };

    return (
        <footer
            ref={refCallback}
            style={{
                backgroundColor,
                color: textColor,
                padding: `${padding}px`,
                outline: selected ? '2px solid #8b5cf6' : 'none',
            }}
        >
            {/* Link Columns */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 mb-8">
                {columns.map((column, colIndex) => (
                    <div key={colIndex}>
                        <h3 className="font-semibold text-white mb-4">{column.title}</h3>
                        <ul className="space-y-2">
                            {column.links.map((link, linkIndex) => (
                                <li key={linkIndex}>
                                    <a
                                        href={link.href}
                                        className="hover:text-white transition-colors text-sm"
                                    >
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            {/* Bottom: Social + Copyright */}
            <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                {/* Social Links */}
                <div className="flex gap-4">
                    {socialLinks.map((social, index) => (
                        <a
                            key={index}
                            href={social.href}
                            className="hover:text-white transition-colors"
                        >
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                viewBox="0 0 24 24"
                            >
                                <SocialIcon platform={social.platform} />
                            </svg>
                        </a>
                    ))}
                </div>

                {/* Copyright */}
                <p className="text-sm">{copyright}</p>
            </div>
        </footer>
    );
};

Footer.craft = {
    displayName: 'Footer',
    props: {
        columns: [
            {
                title: 'Shop',
                links: [
                    { label: 'All Products', href: '#' },
                    { label: 'New Arrivals', href: '#' },
                    { label: 'Sale', href: '#' },
                ],
            },
            {
                title: 'Company',
                links: [
                    { label: 'About Us', href: '#' },
                    { label: 'Contact', href: '#' },
                    { label: 'Careers', href: '#' },
                ],
            },
        ],
        copyright: '© 2024 Store Name. All rights reserved.',
        socialLinks: [
            { platform: 'facebook', href: '#' },
            { platform: 'twitter', href: '#' },
            { platform: 'instagram', href: '#' },
        ],
        style: {
            backgroundColor: '#111827',
            textColor: '#9ca3af',
            padding: 48,
        },
    },
    related: {
        settings: FooterSettings,
    },
};
