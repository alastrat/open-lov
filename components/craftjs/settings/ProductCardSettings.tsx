'use client';

import React from 'react';
import { useNode } from '@craftjs/core';

export function ProductCardSettings() {
    const {
        actions: { setProp },
        title,
        price,
        originalPrice,
        badge,
        rating,
        image,
        style,
    } = useNode((node) => ({
        title: node.data.props.title,
        price: node.data.props.price,
        originalPrice: node.data.props.originalPrice,
        badge: node.data.props.badge,
        rating: node.data.props.rating,
        image: node.data.props.image,
        style: node.data.props.style || {},
    }));

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Product Title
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
                    Image URL
                </label>
                <input
                    type="url"
                    value={image || ''}
                    onChange={(e) => setProp((props: any) => (props.image = e.target.value))}
                    placeholder="https://..."
                    className="w-full px-2 py-1 text-sm border rounded"
                />
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Price
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        value={price || 0}
                        onChange={(e) => setProp((props: any) => (props.price = parseFloat(e.target.value)))}
                        className="w-full px-2 py-1 text-sm border rounded"
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Original Price
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        value={originalPrice || ''}
                        onChange={(e) => setProp((props: any) => (props.originalPrice = e.target.value ? parseFloat(e.target.value) : undefined))}
                        placeholder="For sale"
                        className="w-full px-2 py-1 text-sm border rounded"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Badge Text (optional)
                </label>
                <input
                    type="text"
                    value={badge || ''}
                    onChange={(e) => setProp((props: any) => (props.badge = e.target.value))}
                    placeholder="NEW, HOT, etc."
                    className="w-full px-2 py-1 text-sm border rounded"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Rating: {rating || 0}
                </label>
                <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={rating || 0}
                    onChange={(e) => setProp((props: any) => (props.rating = parseFloat(e.target.value)))}
                    className="w-full"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                    Border Radius: {style.borderRadius || 12}px
                </label>
                <input
                    type="range"
                    min="0"
                    max="24"
                    value={style.borderRadius || 12}
                    onChange={(e) =>
                        setProp((props: any) => (props.style = { ...props.style, borderRadius: parseInt(e.target.value) }))
                    }
                    className="w-full"
                />
            </div>

            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="shadow"
                    checked={style.shadow !== false}
                    onChange={(e) => setProp((props: any) => (props.style = { ...props.style, shadow: e.target.checked }))}
                    className="rounded"
                />
                <label htmlFor="shadow" className="text-xs text-gray-700">
                    Show Shadow
                </label>
            </div>
        </div>
    );
}
