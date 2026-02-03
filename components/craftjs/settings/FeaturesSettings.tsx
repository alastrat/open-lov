'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function FeaturesSettings() {
    const {
        actions: { setProp },
        title,
        subtitle,
        showTitle,
        columns,
        style,
    } = useNode((node) => ({
        title: node.data.props.title,
        subtitle: node.data.props.subtitle,
        showTitle: node.data.props.showTitle,
        columns: node.data.props.columns,
        style: node.data.props.style || {},
    }));

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="showTitle"
                    checked={showTitle}
                    onChange={(e) => setProp((props: any) => (props.showTitle = e.target.checked))}
                    className="rounded"
                />
                <label htmlFor="showTitle" className="text-xs text-gray-700">
                    Show Section Header
                </label>
            </div>

            {showTitle && (
                <>
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Title
                        </label>
                        <input
                            type="text"
                            value={title || ''}
                            onChange={(e) => setProp((props: any) => (props.title = e.target.value))}
                            className="w-full px-2 py-1 text-sm border rounded"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Subtitle
                        </label>
                        <textarea
                            value={subtitle || ''}
                            onChange={(e) => setProp((props: any) => (props.subtitle = e.target.value))}
                            rows={2}
                            className="w-full px-2 py-1 text-sm border rounded resize-none"
                        />
                    </div>
                </>
            )}

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Columns
                </label>
                <select
                    value={columns || 4}
                    onChange={(e) => setProp((props: any) => (props.columns = parseInt(e.target.value)))}
                    className="w-full px-2 py-1 text-sm border rounded"
                >
                    <option value={2}>2 Columns</option>
                    <option value={3}>3 Columns</option>
                    <option value={4}>4 Columns</option>
                </select>
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Icon Color
                </label>
                <input
                    type="color"
                    value={style.iconColor || '#8b5cf6'}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, iconColor: e.target.value }))
                    }
                    className="w-full h-8 rounded cursor-pointer"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Background Color
                </label>
                <input
                    type="color"
                    value={style.backgroundColor || '#f9fafb'}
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
                    value={style.textColor || '#111827'}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, textColor: e.target.value }))
                    }
                    className="w-full h-8 rounded cursor-pointer"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Padding: {style.padding || 64}px
                </label>
                <input
                    type="range"
                    min="16"
                    max="128"
                    value={style.padding || 64}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, padding: parseInt(e.target.value) }))
                    }
                    className="w-full"
                />
            </div>
        </div>
    );
}
