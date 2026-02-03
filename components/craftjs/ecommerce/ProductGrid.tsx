'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import { ProductGridSettings } from '../settings/ProductGridSettings';

export interface Product {
    id: string;
    image: string;
    title: string;
    price: number;
    originalPrice?: number;
    badge?: string;
    rating?: number;
}

export interface ProductGridProps {
    products?: Product[];
    columns?: 2 | 3 | 4;
    title?: string;
    showTitle?: boolean;
    style?: {
        gap?: number;
        padding?: number;
        backgroundColor?: string;
    };
}

export const ProductGrid: UserComponent<ProductGridProps> = ({
    products = [
        { id: '1', image: '', title: 'Product 1', price: 29.99, rating: 4.5 },
        { id: '2', image: '', title: 'Product 2', price: 39.99, originalPrice: 49.99, rating: 4.0 },
        { id: '3', image: '', title: 'Product 3', price: 19.99, badge: 'NEW', rating: 5.0 },
        { id: '4', image: '', title: 'Product 4', price: 24.99, rating: 4.2 },
    ],
    columns = 4,
    title = 'Featured Products',
    showTitle = true,
    style = {},
}) => {
    const {
        connectors: { connect, drag },
        selected,
    } = useNode((state) => ({
        selected: state.events.selected,
    }));

    const refCallback = useCallback(
        (ref: HTMLElement | null) => {
            if (ref) {
                connect(drag(ref));
            }
        },
        [connect, drag]
    );

    const { gap = 24, padding = 32, backgroundColor = 'transparent' } = style;

    const gridCols = {
        2: 'grid-cols-1 sm:grid-cols-2',
        3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    };

    return (
        <section
            ref={refCallback}
            style={{
                backgroundColor,
                padding: `${padding}px`,
                outline: selected ? '2px solid #8b5cf6' : 'none',
            }}
        >
            {/* Section Title */}
            {showTitle && title && (
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>
            )}

            {/* Product Grid */}
            <div
                className={`grid ${gridCols[columns]}`}
                style={{ gap: `${gap}px` }}
            >
                {products.map((product, index) => (
                    <div
                        key={product.id || index}
                        className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow"
                    >
                        {/* Image */}
                        <div className="relative aspect-square overflow-hidden bg-gray-100">
                            {product.image ? (
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                            )}

                            {/* Badge */}
                            {product.badge && (
                                <span className="absolute top-2 left-2 px-2 py-1 text-xs font-semibold rounded-full bg-red-500 text-white">
                                    {product.badge}
                                </span>
                            )}
                        </div>

                        {/* Content */}
                        <div className="p-4">
                            {/* Rating */}
                            {product.rating && (
                                <div className="flex items-center gap-1 mb-2">
                                    {[...Array(5)].map((_, i) => (
                                        <svg
                                            key={i}
                                            className={`w-3 h-3 ${i < Math.floor(product.rating!) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                </div>
                            )}

                            <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{product.title}</h3>

                            <div className="flex items-center gap-2">
                                <span className="text-lg font-bold text-gray-900">
                                    ${product.price.toFixed(2)}
                                </span>
                                {product.originalPrice && (
                                    <span className="text-sm text-gray-500 line-through">
                                        ${product.originalPrice.toFixed(2)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

ProductGrid.craft = {
    displayName: 'ProductGrid',
    props: {
        products: [
            { id: '1', image: '', title: 'Product 1', price: 29.99, rating: 4.5 },
            { id: '2', image: '', title: 'Product 2', price: 39.99, originalPrice: 49.99, rating: 4.0 },
            { id: '3', image: '', title: 'Product 3', price: 19.99, badge: 'NEW', rating: 5.0 },
            { id: '4', image: '', title: 'Product 4', price: 24.99, rating: 4.2 },
        ],
        columns: 4,
        title: 'Featured Products',
        showTitle: true,
        style: {
            gap: 24,
            padding: 32,
            backgroundColor: 'transparent',
        },
    },
    related: {
        settings: ProductGridSettings,
    },
};
