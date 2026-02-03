'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function ContainerSettings() {
    const { actions: { setProp }, props } = useNode((node) => ({
        props: node.data.props,
    }));

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Direction
                </label>
                <div className="flex gap-1">
                    {(['row', 'column'] as const).map((dir) => (
                        <button
                            key={dir}
                            onClick={() => setProp((props: any) => props.flexDirection = dir)}
                            className={`flex-1 px-3 py-2 border rounded-md text-sm capitalize ${props.flexDirection === dir ? 'bg-blue-100 border-blue-500' : ''
                                }`}
                        >
                            {dir}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Justify Content
                </label>
                <select
                    value={props.justifyContent || 'start'}
                    onChange={(e) => setProp((props: any) => props.justifyContent = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                >
                    <option value="start">Start</option>
                    <option value="center">Center</option>
                    <option value="end">End</option>
                    <option value="between">Space Between</option>
                    <option value="around">Space Around</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Align Items
                </label>
                <select
                    value={props.alignItems || 'stretch'}
                    onChange={(e) => setProp((props: any) => props.alignItems = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                >
                    <option value="start">Start</option>
                    <option value="center">Center</option>
                    <option value="end">End</option>
                    <option value="stretch">Stretch</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gap
                </label>
                <input
                    type="range"
                    min={0}
                    max={12}
                    value={props.gap || 4}
                    onChange={(e) => setProp((props: any) => props.gap = parseInt(e.target.value))}
                    className="w-full"
                />
                <span className="text-sm text-gray-500">{(props.gap || 4) * 4}px</span>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Background Color
                </label>
                <input
                    type="color"
                    value={props.style?.backgroundColor || '#ffffff'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.backgroundColor = e.target.value;
                    })}
                    className="w-full h-10 rounded-md cursor-pointer"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Padding
                </label>
                <div className="grid grid-cols-2 gap-2">
                    {(['Top', 'Right', 'Bottom', 'Left'] as const).map((side) => (
                        <div key={side}>
                            <label className="text-xs text-gray-500">{side}</label>
                            <input
                                type="number"
                                min={0}
                                max={100}
                                value={props.style?.[`padding${side}`] || 16}
                                onChange={(e) => setProp((props: any) => {
                                    if (!props.style) props.style = {};
                                    props.style[`padding${side}`] = parseInt(e.target.value);
                                })}
                                className="w-full px-2 py-1 border rounded text-sm"
                            />
                        </div>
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
                    max={32}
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
                    Min Height
                </label>
                <input
                    type="text"
                    value={props.style?.minHeight || '50px'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.minHeight = e.target.value;
                    })}
                    placeholder="50px or 100vh"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>
        </div>
    );
}
