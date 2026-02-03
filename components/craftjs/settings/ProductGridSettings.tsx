'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function ProductGridSettings() {
    const {
        actions: { setProp },
        title,
        showTitle,
        columns,
        style,
    } = useNode((node) => ({
        title: node.data.props.title,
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
                    Show Section Title
                </label>
            </div>

            {showTitle && (
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Section Title
                    </label>
                    <input
                        type="text"
                        value={title || ''}
                        onChange={(e) => setProp((props: any) => (props.title = e.target.value))}
                        className="w-full px-2 py-1 text-sm border rounded"
                    />
                </div>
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
                    Gap: {style.gap || 24}px
                </label>
                <input
                    type="range"
                    min="8"
                    max="48"
                    value={style.gap || 24}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, gap: parseInt(e.target.value) }))
                    }
                    className="w-full"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Padding: {style.padding || 32}px
                </label>
                <input
                    type="range"
                    min="0"
                    max="64"
                    value={style.padding || 32}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, padding: parseInt(e.target.value) }))
                    }
                    className="w-full"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Background Color
                </label>
                <div className="flex gap-2">
                    <input
                        type="color"
                        value={style.backgroundColor || '#ffffff'}
                        onChange={(e) =>
                            setProp((props: any) => (props.style = { ...props.style, backgroundColor: e.target.value }))
                        }
                        className="w-10 h-8 rounded cursor-pointer"
                    />
                    <button
                        onClick={() =>
                            setProp((props: any) => (props.style = { ...props.style, backgroundColor: 'transparent' }))
                        }
                        className="px-2 py-1 text-xs border rounded hover:bg-gray-50"
                    >
                        Transparent
                    </button>
                </div>
            </div>
        </div>
    );
}
