'use client';

import React, { useCallback } from 'react';
import { useEditor, Element } from '@craftjs/core';
import {
    Text,
    Button,
    Container,
    Hero,
    CraftImage,
    Header,
    Footer,
    ProductCard,
    ProductGrid,
    Section,
    Features,
} from '@/components/craftjs';

interface PaletteItemProps {
    name: string;
    icon: React.ReactNode;
    element: React.ReactElement;
}

function PaletteItem({ name, icon, element }: PaletteItemProps) {
    const { connectors } = useEditor();

    const setRef = useCallback((ref: HTMLDivElement | null) => {
        if (ref) connectors.create(ref, element);
    }, [connectors, element]);

    return (
        <div
            ref={setRef as any}
            className="flex items-center gap-3 p-2 bg-gray-50 border rounded-lg cursor-move hover:bg-gray-100 hover:border-purple-300 transition-colors"
        >
            <div className="w-7 h-7 bg-white border rounded flex items-center justify-center text-gray-600">
                {icon}
            </div>
            <span className="text-xs font-medium text-gray-700">{name}</span>
        </div>
    );
}

export function ComponentPalette() {
    return (
        <div className="p-3 space-y-4 overflow-y-auto max-h-full">
            {/* Primitives */}
            <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Primitives
                </h3>
                <div className="space-y-1.5">
                    <PaletteItem
                        name="Text"
                        icon={<TextIcon />}
                        element={<Text text="Edit this text" />}
                    />
                    <PaletteItem
                        name="Image"
                        icon={<ImageIcon />}
                        element={<CraftImage src="" alt="Image" />}
                    />
                    <PaletteItem
                        name="Button"
                        icon={<ButtonIcon />}
                        element={<Button text="Click me" />}
                    />
                    <PaletteItem
                        name="Container"
                        icon={<ContainerIcon />}
                        element={
                            <Element is={Container} canvas flexDirection="column" gap={2}>
                            </Element>
                        }
                    />
                </div>
            </div>

            {/* Layout */}
            <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Layout
                </h3>
                <div className="space-y-1.5">
                    <PaletteItem
                        name="Header"
                        icon={<HeaderIcon />}
                        element={<Header logoText="My Store" />}
                    />
                    <PaletteItem
                        name="Footer"
                        icon={<FooterIcon />}
                        element={<Footer />}
                    />
                    <PaletteItem
                        name="Section"
                        icon={<SectionIcon />}
                        element={<Section title="Section Title" />}
                    />
                </div>
            </div>

            {/* E-Commerce */}
            <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    E-Commerce
                </h3>
                <div className="space-y-1.5">
                    <PaletteItem
                        name="Hero"
                        icon={<HeroIcon />}
                        element={<Hero title="Welcome" subtitle="Your store awaits" />}
                    />
                    <PaletteItem
                        name="Product Card"
                        icon={<ProductIcon />}
                        element={<ProductCard title="Product Name" price={29.99} />}
                    />
                    <PaletteItem
                        name="Product Grid"
                        icon={<GridIcon />}
                        element={<ProductGrid columns={3} />}
                    />
                    <PaletteItem
                        name="Features"
                        icon={<FeaturesIcon />}
                        element={<Features columns={3} />}
                    />
                </div>
            </div>

            <div className="p-2 bg-purple-50 rounded-lg">
                <p className="text-xs text-purple-700">
                    <strong>Tip:</strong> Drag components onto the canvas
                </p>
            </div>
        </div>
    );
}

// Icon components
function TextIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8m-8 6h16" />
        </svg>
    );
}

function ImageIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    );
}

function ButtonIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
    );
}

function ContainerIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
        </svg>
    );
}

function HeroIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    );
}

function HeaderIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16" />
        </svg>
    );
}

function FooterIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 18h16M4 14h16" />
        </svg>
    );
}

function SectionIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4h16v16H4z" />
        </svg>
    );
}

function ProductIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
    );
}

function GridIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
    );
}

function FeaturesIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
    );
}

