'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function ImageSettings() {
    const { actions: { setProp }, props } = useNode((node) => ({
        props: node.data.props,
    }));

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Image URL
                </label>
                <input
                    type="text"
                    value={props.src || ''}
                    onChange={(e) => setProp((props: any) => props.src = e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alt Text
                </label>
                <input
                    type="text"
                    value={props.alt || ''}
                    onChange={(e) => setProp((props: any) => props.alt = e.target.value)}
                    placeholder="Image description"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fit Mode
                </label>
                <select
                    value={props.objectFit || 'cover'}
                    onChange={(e) => setProp((props: any) => props.objectFit = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                >
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                    <option value="fill">Fill</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Border Radius
                </label>
                <input
                    type="range"
                    min={0}
                    max={50}
                    value={props.style?.borderRadius || 0}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.borderRadius = parseInt(e.target.value);
                    })}
                    className="w-full"
                />
                <span className="text-sm text-gray-500">{props.style?.borderRadius || 0}px</span>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Width
                </label>
                <input
                    type="text"
                    value={props.style?.width || '100%'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.width = e.target.value;
                    })}
                    placeholder="100% or 300px"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Height
                </label>
                <input
                    type="text"
                    value={props.style?.height || 'auto'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.height = e.target.value;
                    })}
                    placeholder="auto or 200px"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>
        </div>
    );
}
