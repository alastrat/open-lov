'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function ButtonSettings() {
    const { actions: { setProp }, props } = useNode((node) => ({
        props: node.data.props,
    }));

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Button Text
                </label>
                <input
                    type="text"
                    value={props.text || ''}
                    onChange={(e) => setProp((props: any) => props.text = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Link URL
                </label>
                <input
                    type="text"
                    value={props.href || ''}
                    onChange={(e) => setProp((props: any) => props.href = e.target.value)}
                    placeholder="https://... or /page"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Variant
                </label>
                <div className="flex gap-1">
                    {(['primary', 'secondary', 'outline'] as const).map((variant) => (
                        <button
                            key={variant}
                            onClick={() => setProp((props: any) => props.variant = variant)}
                            className={`flex-1 px-3 py-2 border rounded-md text-sm capitalize ${props.variant === variant ? 'bg-blue-100 border-blue-500' : ''
                                }`}
                        >
                            {variant}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Size
                </label>
                <div className="flex gap-1">
                    {(['sm', 'md', 'lg'] as const).map((size) => (
                        <button
                            key={size}
                            onClick={() => setProp((props: any) => props.size = size)}
                            className={`flex-1 px-3 py-2 border rounded-md text-sm uppercase ${props.size === size ? 'bg-blue-100 border-blue-500' : ''
                                }`}
                        >
                            {size}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Border Radius
                </label>
                <input
                    type="range"
                    min={0}
                    max={24}
                    value={props.style?.borderRadius || 8}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.borderRadius = parseInt(e.target.value);
                    })}
                    className="w-full"
                />
                <span className="text-sm text-gray-500">{props.style?.borderRadius || 8}px</span>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Background Color (override)
                </label>
                <input
                    type="color"
                    value={props.style?.backgroundColor || '#3b82f6'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.backgroundColor = e.target.value;
                    })}
                    className="w-full h-10 rounded-md cursor-pointer"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Text Color (override)
                </label>
                <input
                    type="color"
                    value={props.style?.color || '#ffffff'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.color = e.target.value;
                    })}
                    className="w-full h-10 rounded-md cursor-pointer"
                />
            </div>
        </div>
    );
}
