'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import type { TextProps } from '@/types/craftjs-types';
import { TextSettings } from '../settings/TextSettings';

const tagMap = {
    p: 'p',
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    span: 'span',
} as const;

export const Text: UserComponent<TextProps> = ({
    text,
    as = 'p',
    style = {},
    className = '',
}) => {
    const { connectors: { connect, drag }, selected, hovered } = useNode((node) => ({
        selected: node.events.selected,
        hovered: node.events.hovered,
    }));

    const Tag = tagMap[as] || 'p';

    const inlineStyle: React.CSSProperties = {
        backgroundColor: style.backgroundColor,
        color: style.color,
        fontSize: style.fontSize ? `${style.fontSize}px` : undefined,
        fontWeight: style.fontWeight,
        textAlign: style.textAlign,
        paddingTop: style.paddingTop ? `${style.paddingTop}px` : undefined,
        paddingRight: style.paddingRight ? `${style.paddingRight}px` : undefined,
        paddingBottom: style.paddingBottom ? `${style.paddingBottom}px` : undefined,
        paddingLeft: style.paddingLeft ? `${style.paddingLeft}px` : undefined,
        marginTop: style.marginTop ? `${style.marginTop}px` : undefined,
        marginRight: style.marginRight ? `${style.marginRight}px` : undefined,
        marginBottom: style.marginBottom ? `${style.marginBottom}px` : undefined,
        marginLeft: style.marginLeft ? `${style.marginLeft}px` : undefined,
    };

    const setRef = useCallback((ref: HTMLElement | null) => {
        if (ref) connect(drag(ref));
    }, [connect, drag]);

    return (
        <Tag
            ref={setRef as any}
            style={inlineStyle}
            className={`
        ${className}
        ${selected ? 'outline outline-2 outline-blue-500' : ''}
        ${hovered && !selected ? 'outline outline-1 outline-blue-300' : ''}
        transition-all cursor-pointer
      `}
        >
            {text}
        </Tag>
    );
};

Text.craft = {
    displayName: 'Text',
    props: {
        text: 'Edit this text',
        as: 'p',
        style: {
            fontSize: 16,
            color: '#000000',
        },
    },
    related: {
        settings: TextSettings,
    },
};
