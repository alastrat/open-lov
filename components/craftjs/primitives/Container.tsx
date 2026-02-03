'use client';

import React, { useCallback } from 'react';
import { useNode, Element, UserComponent } from '@craftjs/core';
import type { ContainerProps } from '@/types/craftjs-types';
import { ContainerSettings } from '../settings/ContainerSettings';

const justifyMap = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
} as const;

const alignMap = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
} as const;

export const Container: UserComponent<ContainerProps> = ({
    flexDirection = 'column',
    justifyContent = 'start',
    alignItems = 'stretch',
    gap = 4,
    style = {},
    className = '',
    children,
}) => {
    const { connectors: { connect, drag }, selected, hovered } = useNode((node) => ({
        selected: node.events.selected,
        hovered: node.events.hovered,
    }));

    const inlineStyle: React.CSSProperties = {
        backgroundColor: style.backgroundColor,
        paddingTop: style.paddingTop ? `${style.paddingTop}px` : undefined,
        paddingRight: style.paddingRight ? `${style.paddingRight}px` : undefined,
        paddingBottom: style.paddingBottom ? `${style.paddingBottom}px` : undefined,
        paddingLeft: style.paddingLeft ? `${style.paddingLeft}px` : undefined,
        marginTop: style.marginTop ? `${style.marginTop}px` : undefined,
        marginRight: style.marginRight ? `${style.marginRight}px` : undefined,
        marginBottom: style.marginBottom ? `${style.marginBottom}px` : undefined,
        marginLeft: style.marginLeft ? `${style.marginLeft}px` : undefined,
        borderRadius: style.borderRadius ? `${style.borderRadius}px` : undefined,
        minHeight: style.minHeight || '50px',
        gap: `${gap * 4}px`, // Convert to pixels (gap=4 means 16px)
    };

    const setRef = useCallback((ref: HTMLDivElement | null) => {
        if (ref) connect(drag(ref));
    }, [connect, drag]);

    return (
        <div
            ref={setRef as any}
            style={inlineStyle}
            className={`
        flex
        ${flexDirection === 'row' ? 'flex-row' : 'flex-col'}
        ${justifyMap[justifyContent]}
        ${alignMap[alignItems]}
        ${className}
        ${selected ? 'outline outline-2 outline-blue-500' : ''}
        ${hovered && !selected ? 'outline outline-1 outline-dashed outline-blue-300' : ''}
        transition-all
      `}
        >
            {children}
        </div>
    );
};

Container.craft = {
    displayName: 'Container',
    props: {
        flexDirection: 'column',
        justifyContent: 'start',
        alignItems: 'stretch',
        gap: 4,
        style: {
            paddingTop: 16,
            paddingRight: 16,
            paddingBottom: 16,
            paddingLeft: 16,
            minHeight: '50px',
        },
    },
    rules: {
        canDrop: () => true,
    },
    related: {
        settings: ContainerSettings,
    },
};

// Canvas Container - a container that can accept dropped components
export const CanvasContainer: UserComponent<ContainerProps> = (props) => {
    return (
        <Element id="canvas" is={Container} canvas {...props}>
            {props.children as any}
        </Element>
    );
};

CanvasContainer.craft = {
    displayName: 'Canvas',
    props: Container.craft?.props,
    rules: {
        canDrop: () => true,
    },
    related: {
        settings: ContainerSettings,
    },
};
