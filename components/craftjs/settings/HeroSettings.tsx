'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function HeroSettings() {
    const { actions: { setProp }, props } = useNode((node) => ({
        props: node.data.props,
    }));

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                </label>
                <input
                    type="text"
                    value={props.title || ''}
                    onChange={(e) => setProp((props: any) => props.title = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subtitle
                </label>
                <textarea
                    value={props.subtitle || ''}
                    onChange={(e) => setProp((props: any) => props.subtitle = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    rows={2}
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Background Image URL
                </label>
                <input
                    type="text"
                    value={props.backgroundImage || ''}
                    onChange={(e) => setProp((props: any) => props.backgroundImage = e.target.value)}
                    placeholder="https://example.com/hero-bg.jpg"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Background Color (if no image)
                </label>
                <input
                    type="color"
                    value={props.style?.backgroundColor || '#1f2937'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.backgroundColor = e.target.value;
                    })}
                    className="w-full h-10 rounded-md cursor-pointer"
                />
            </div>

            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="overlay"
                    checked={props.overlay ?? true}
                    onChange={(e) => setProp((props: any) => props.overlay = e.target.checked)}
                    className="rounded"
                />
                <label htmlFor="overlay" className="text-sm text-gray-700">
                    Show overlay on background image
                </label>
            </div>

            {props.overlay && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Overlay Opacity
                    </label>
                    <input
                        type="range"
                        min={0}
                        max={100}
                        value={props.overlayOpacity ?? 50}
                        onChange={(e) => setProp((props: any) => props.overlayOpacity = parseInt(e.target.value))}
                        className="w-full"
                    />
                    <span className="text-sm text-gray-500">{props.overlayOpacity ?? 50}%</span>
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Text Color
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

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    CTA Button Text
                </label>
                <input
                    type="text"
                    value={props.ctaText || ''}
                    onChange={(e) => setProp((props: any) => props.ctaText = e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    CTA Button URL
                </label>
                <input
                    type="text"
                    value={props.ctaUrl || ''}
                    onChange={(e) => setProp((props: any) => props.ctaUrl = e.target.value)}
                    placeholder="#products or /shop"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Height
                </label>
                <select
                    value={props.style?.minHeight || '60vh'}
                    onChange={(e) => setProp((props: any) => {
                        if (!props.style) props.style = {};
                        props.style.minHeight = e.target.value;
                    })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                >
                    <option value="40vh">Small (40vh)</option>
                    <option value="60vh">Medium (60vh)</option>
                    <option value="80vh">Large (80vh)</option>
                    <option value="100vh">Full Screen (100vh)</option>
                </select>
            </div>
        </div>
    );
}
