'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import type { ImageProps } from '@/types/craftjs-types';
import { ImageSettings } from '../settings/ImageSettings';

export const CraftImage: UserComponent<ImageProps> = ({
    src,
    alt = '',
    objectFit = 'cover',
    style = {},
    className = '',
}) => {
    const { connectors: { connect, drag }, selected, hovered } = useNode((node) => ({
        selected: node.events.selected,
        hovered: node.events.hovered,
    }));

    const inlineStyle: React.CSSProperties = {
        objectFit,
        width: style.width || '100%',
        height: style.height || 'auto',
        borderRadius: style.borderRadius ? `${style.borderRadius}px` : undefined,
    };

    const setRef = useCallback((ref: HTMLDivElement | null) => {
        if (ref) connect(drag(ref));
    }, [connect, drag]);

    return (
        <div
            ref={setRef as any}
            className={`
        ${className}
        ${selected ? 'outline outline-2 outline-blue-500' : ''}
        ${hovered && !selected ? 'outline outline-1 outline-blue-300' : ''}
        transition-all cursor-pointer
      `}
        >
            {src ? (
                <img
                    src={src}
                    alt={alt}
                    style={inlineStyle}
                    className="max-w-full"
                />
            ) : (
                <div
                    className="flex items-center justify-center bg-gray-100 text-gray-400 min-h-[100px]"
                    style={inlineStyle}
                >
                    <span>Click to add image</span>
                </div>
            )}
        </div>
    );
};

CraftImage.craft = {
    displayName: 'Image',
    props: {
        src: '',
        alt: 'Image',
        objectFit: 'cover',
        style: {
            width: '100%',
            height: 'auto',
            borderRadius: 0,
        },
    },
    related: {
        settings: ImageSettings,
    },
};
