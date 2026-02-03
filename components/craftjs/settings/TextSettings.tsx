'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function TextSettings() {
    const { actions: { setProp }, props } = useNode((node) => ({
        props: node.data.props,
    }));

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Text Content
                </label>
                <textarea
                    value={props.text || ''}
                    onChange={(e) => setProp((props: any) => props.text = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    rows={3}
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tag Type
                </label>
                <select
                    value={props.as || 'p'}
                    onChange={(e) => setProp((props: any) => props.as = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                >
                    <option value="p">Paragraph</option>
                    <option value="h1">Heading 1</option>
                    <option value="h2">Heading 2</option>
                    <option value="h3">Heading 3</option>
                    <option value="h4">Heading 4</option>
                    <option value="span">Span</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Font Size
                </label>
                <input
                    type="range"
                    min={12}
                    max={72}
                    value={props.style?.fontSize || 16}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.fontSize = parseInt(e.target.value);
                    })}
                    className="w-full"
                />
                <span className="text-sm text-gray-500">{props.style?.fontSize || 16}px</span>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Text Color
                </label>
                <input
                    type="color"
                    value={props.style?.color || '#000000'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.color = e.target.value;
                    })}
                    className="w-full h-10 rounded-md cursor-pointer"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Font Weight
                </label>
                <select
                    value={props.style?.fontWeight || 'normal'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.fontWeight = e.target.value;
                    })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                >
                    <option value="normal">Normal</option>
                    <option value="medium">Medium</option>
                    <option value="semibold">Semibold</option>
                    <option value="bold">Bold</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Text Align
                </label>
                <div className="flex gap-1">
                    {(['left', 'center', 'right'] as const).map((align) => (
                        <button
                            key={align}
                            onClick={() => setProp((props: any) => {
                                if (!props.style) props.style = {};
                                props.style.textAlign = align;
                            })}
                            className={`flex-1 px-3 py-2 border rounded-md text-sm capitalize ${props.style?.textAlign === align ? 'bg-blue-100 border-blue-500' : ''
                                }`}
                        >
                            {align}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
