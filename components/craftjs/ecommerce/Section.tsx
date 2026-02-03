'use client';

import React, { useCallback } from 'react';
import { useNode, Element, UserComponent } from '@craftjs/core';
import { SectionSettings } from '../settings/SectionSettings';
import { Container } from '../primitives/Container';

export interface SectionProps {
    title?: string;
    subtitle?: string;
    showTitle?: boolean;
    style?: {
        backgroundColor?: string;
        textColor?: string;
        padding?: number;
        textAlign?: 'left' | 'center' | 'right';
    };
    children?: React.ReactNode;
}

export const Section: UserComponent<SectionProps> = ({
    title = 'Section Title',
    subtitle = 'A brief description of this section',
    showTitle = true,
    style = {},
    children,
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
        backgroundColor = '#ffffff',
        textColor = '#111827',
        padding = 64,
        textAlign = 'center',
    } = style;

    return (
        <section
            ref={refCallback}
            style={{
                backgroundColor,
                color: textColor,
                padding: `${padding}px`,
                textAlign,
                outline: selected ? '2px solid #8b5cf6' : 'none',
            }}
        >
            {/* Section Header */}
            {showTitle && (
                <div className="max-w-3xl mx-auto mb-12">
                    <h2 className="text-3xl font-bold mb-4">{title}</h2>
                    {subtitle && (
                        <p className="text-lg opacity-70">{subtitle}</p>
                    )}
                </div>
            )}

            {/* Section Content (Canvas) */}
            <Element id="section-content" is={Container} canvas>
                {children}
            </Element>
        </section>
    );
};

Section.craft = {
    displayName: 'Section',
    props: {
        title: 'Section Title',
        subtitle: 'A brief description of this section',
        showTitle: true,
        style: {
            backgroundColor: '#ffffff',
            textColor: '#111827',
            padding: 64,
            textAlign: 'center',
        },
    },
    related: {
        settings: SectionSettings,
    },
};
