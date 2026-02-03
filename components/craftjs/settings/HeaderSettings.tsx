'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function HeaderSettings() {
    const {
        actions: { setProp },
        logoText,
        showCart,
        style,
    } = useNode((node) => ({
        logoText: node.data.props.logoText,
        showCart: node.data.props.showCart,
        style: node.data.props.style || {},
    }));

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Logo Text
                </label>
                <input
                    type="text"
                    value={logoText || ''}
                    onChange={(e) => setProp((props: any) => (props.logoText = e.target.value))}
                    className="w-full px-2 py-1 text-sm border rounded"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Logo URL (optional)
                </label>
                <input
                    type="url"
                    onChange={(e) => setProp((props: any) => (props.logo = e.target.value))}
                    placeholder="https://..."
                    className="w-full px-2 py-1 text-sm border rounded"
                />
            </div>

            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="showCart"
                    checked={showCart}
                    onChange={(e) => setProp((props: any) => (props.showCart = e.target.checked))}
                    className="rounded"
                />
                <label htmlFor="showCart" className="text-xs text-gray-700">
                    Show Cart Icon
                </label>
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Background Color
                </label>
                <input
                    type="color"
                    value={style.backgroundColor || '#1f2937'}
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
                    value={style.textColor || '#ffffff'}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, textColor: e.target.value }))
                    }
                    className="w-full h-8 rounded cursor-pointer"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Padding: {style.padding || 16}px
                </label>
                <input
                    type="range"
                    min="8"
                    max="32"
                    value={style.padding || 16}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, padding: parseInt(e.target.value) }))
                    }
                    className="w-full"
                />
            </div>
        </div>
    );
}
