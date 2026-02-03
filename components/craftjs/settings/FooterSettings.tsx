'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function FooterSettings() {
    const {
        actions: { setProp },
        copyright,
        style,
    } = useNode((node) => ({
        copyright: node.data.props.copyright,
        style: node.data.props.style || {},
    }));

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Copyright Text
                </label>
                <input
                    type="text"
                    value={copyright || ''}
                    onChange={(e) => setProp((props: any) => (props.copyright = e.target.value))}
                    className="w-full px-2 py-1 text-sm border rounded"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Background Color
                </label>
                <input
                    type="color"
                    value={style.backgroundColor || '#111827'}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, backgroundColor: e.target.value }))
                    }
                    className="w-full h-8 rounded cursor-pointer"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Text Color
                </label>
                <input
                    type="color"
                    value={style.textColor || '#9ca3af'}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, textColor: e.target.value }))
                    }
                    className="w-full h-8 rounded cursor-pointer"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Padding: {style.padding || 48}px
                </label>
                <input
                    type="range"
                    min="16"
                    max="80"
                    value={style.padding || 48}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, padding: parseInt(e.target.value) }))
                    }
                    className="w-full"
                />
            </div>
        </div>
    );
}
