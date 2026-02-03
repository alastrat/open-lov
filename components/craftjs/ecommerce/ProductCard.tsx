'use client';

import React, { useCallback } from 'react';
import { useNode, UserComponent } from '@craftjs/core';
import { ProductCardSettings } from '../settings/ProductCardSettings';

export interface ProductCardProps {
    image?: string;
    title?: string;
    price?: number;
    originalPrice?: number;
    badge?: string;
    rating?: number;
    href?: string;
    style?: {
        borderRadius?: number;
        shadow?: boolean;
    };
}

export const ProductCard: UserComponent<ProductCardProps> = ({
    image = '',
    title = 'Product Name',
    price = 29.99,
    originalPrice,
    badge,
    rating = 4.5,
    href = '#',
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

    const { borderRadius = 12, shadow = true } = style;
    const isOnSale = originalPrice && originalPrice > price;
    const discount = isOnSale ? Math.round((1 - price / originalPrice!) * 100) : 0;

    return (
        <div
            ref={refCallback}
            style={{
                borderRadius: `${borderRadius}px`,
                outline: selected ? '2px solid #8b5cf6' : 'none',
            }}
            className={`group bg-white overflow-hidden ${shadow ? 'shadow-md hover:shadow-lg' : 'border'} transition-shadow`}
        >
            {/* Image Container */}
            <div className="relative aspect-square overflow-hidden bg-gray-100">
                {image ? (
                    <img
                        src={image}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                )}

                {/* Badge */}
                {(badge || isOnSale) && (
                    <span className="absolute top-2 left-2 px-2 py-1 text-xs font-semibold rounded-full bg-red-500 text-white">
                        {badge || `${discount}% OFF`}
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="p-4">
                {/* Rating */}
                {rating > 0 && (
                    <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                            <svg
                                key={i}
                                className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                viewBox="0 0 20 20"
                            >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                        <span className="text-xs text-gray-500 ml-1">({rating})</span>
                    </div>
                )}

                {/* Title */}
                <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{title}</h3>

                {/* Price */}
                <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-gray-900">
                        ${price.toFixed(2)}
                    </span>
                    {isOnSale && (
                        <span className="text-sm text-gray-500 line-through">
                            ${originalPrice!.toFixed(2)}
                        </span>
                    )}
                </div>

                {/* Add to Cart Button */}
                <a
                    href={href}
                    className="mt-4 block w-full py-2 text-center text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                    Add to Cart
                </a>
            </div>
        </div>
    );
};

ProductCard.craft = {
    displayName: 'ProductCard',
    props: {
        image: '',
        title: 'Product Name',
        price: 29.99,
        originalPrice: undefined,
        badge: '',
        rating: 4.5,
        href: '#',
        style: {
            borderRadius: 12,
            shadow: true,
        },
    },
    related: {
        settings: ProductCardSettings,
    },
};
