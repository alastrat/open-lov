'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import { FeaturesSettings } from '../settings/FeaturesSettings';

export interface Feature {
    icon?: string;
    title: string;
    description: string;
}

export interface FeaturesProps {
    features?: Feature[];
    columns?: 2 | 3 | 4;
    title?: string;
    subtitle?: string;
    showTitle?: boolean;
    style?: {
        backgroundColor?: string;
        textColor?: string;
        padding?: number;
        iconColor?: string;
    };
}

const defaultFeatures: Feature[] = [
    {
        icon: 'truck',
        title: 'Free Shipping',
        description: 'Free shipping on all orders over $50',
    },
    {
        icon: 'shield',
        title: 'Secure Payment',
        description: '100% secure payment processing',
    },
    {
        icon: 'refresh',
        title: 'Easy Returns',
        description: '30-day hassle-free return policy',
    },
    {
        icon: 'support',
        title: '24/7 Support',
        description: 'Round-the-clock customer support',
    },
];

export const Features: UserComponent<FeaturesProps> = ({
    features = defaultFeatures,
    columns = 4,
    title = 'Why Choose Us',
    subtitle = 'We provide the best shopping experience',
    showTitle = true,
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
        backgroundColor = '#f9fafb',
        textColor = '#111827',
        padding = 64,
        iconColor = '#8b5cf6',
    } = style;

    const gridCols = {
        2: 'grid-cols-1 sm:grid-cols-2',
        3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    };

    const IconComponent = ({ icon }: { icon?: string }) => {
        const iconMap: Record<string, React.ReactNode> = {
            truck: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16h.01M12 16h.01M16 16h.01M21 12c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v6zM7 16l2.5-8h5l2.5 8M5 12h14" />
            ),
            shield: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            ),
            refresh: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            ),
            support: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            ),
            star: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            ),
        };

        return iconMap[icon || 'star'] || iconMap.star;
    };

    return (
        <section
            ref={refCallback}
            style={{
                backgroundColor,
                color: textColor,
                padding: `${padding}px`,
                outline: selected ? '2px solid #8b5cf6' : 'none',
            }}
        >
            {/* Section Header */}
            {showTitle && (
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <h2 className="text-3xl font-bold mb-4">{title}</h2>
                    {subtitle && <p className="text-lg opacity-70">{subtitle}</p>}
                </div>
            )}

            {/* Features Grid */}
            <div className={`grid ${gridCols[columns]} gap-8`}>
                {features.map((feature, index) => (
                    <div key={index} className="text-center p-6">
                        {/* Icon */}
                        <div
                            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                            style={{ backgroundColor: `${iconColor}20` }}
                        >
                            <svg
                                className="w-8 h-8"
                                fill="none"
                                stroke={iconColor}
                                viewBox="0 0 24 24"
                            >
                                <IconComponent icon={feature.icon} />
                            </svg>
                        </div>

                        {/* Content */}
                        <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                        <p className="text-sm opacity-70">{feature.description}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

Features.craft = {
    displayName: 'Features',
    props: {
        features: defaultFeatures,
        columns: 4,
        title: 'Why Choose Us',
        subtitle: 'We provide the best shopping experience',
        showTitle: true,
        style: {
            backgroundColor: '#f9fafb',
            textColor: '#111827',
            padding: 64,
            iconColor: '#8b5cf6',
        },
    },
    related: {
        settings: FeaturesSettings,
    },
};
