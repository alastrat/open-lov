'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import type { HeroProps } from '@/types/craftjs-types';
import { HeroSettings } from '../settings/HeroSettings';

export const Hero: UserComponent<HeroProps> = ({
    title = 'Welcome to Our Store',
    subtitle = 'Discover amazing products',
    backgroundImage,
    ctaText = 'Shop Now',
    ctaUrl = '#',
    overlay = true,
    overlayOpacity = 50,
    style = {},
}) => {
    const { connectors: { connect, drag }, selected, hovered } = useNode((node) => ({
        selected: node.events.selected,
        hovered: node.events.hovered,
    }));

    const setRef = useCallback((ref: HTMLElement | null) => {
        if (ref) connect(drag(ref));
    }, [connect, drag]);

    return (
        <section
            ref={setRef as any}
            className={`
        relative w-full min-h-[60vh] flex items-center justify-center
        ${selected ? 'ring-2 ring-blue-500' : ''}
        ${hovered && !selected ? 'ring-1 ring-blue-300' : ''}
        transition-all cursor-pointer
      `}
            style={{
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundColor: !backgroundImage ? (style.backgroundColor || '#1f2937') : undefined,
                minHeight: style.minHeight || '60vh',
            }}
        >
            {/* Overlay */}
            {overlay && backgroundImage && (
                <div
                    className="absolute inset-0 bg-black"
                    style={{ opacity: overlayOpacity / 100 }}
                />
            )}

            {/* Content */}
            <div className="relative z-10 container mx-auto px-6 text-center">
                <h1
                    className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4"
                    style={{ color: style.color || '#ffffff' }}
                >
                    {title}
                </h1>

                {subtitle && (
                    <p
                        className="text-lg md:text-xl mb-8 max-w-2xl mx-auto"
                        style={{ color: style.color ? `${style.color}cc` : '#ffffffcc' }}
                    >
                        {subtitle}
                    </p>
                )}

                {ctaText && (
                    <a
                        href={ctaUrl}
                        onClick={(e) => e.preventDefault()}
                        className="inline-flex items-center px-8 py-4 bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                    >
                        {ctaText}
                        <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </a>
                )}
            </div>
        </section>
    );
};

Hero.craft = {
    displayName: 'Hero',
    props: {
        title: 'Welcome to Our Store',
        subtitle: 'Discover amazing products crafted with care',
        backgroundImage: '',
        ctaText: 'Shop Now',
        ctaUrl: '#products',
        overlay: true,
        overlayOpacity: 50,
        style: {
            backgroundColor: '#1f2937',
            color: '#ffffff',
            minHeight: '60vh',
        },
    },
    related: {
        settings: HeroSettings,
    },
};
