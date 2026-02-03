'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { Editor, Frame, Element } from '@craftjs/core';
import type { EditorMode, CraftState } from '@/types/craftjs-types';

// Import user components (will be created next)
// These are registered with Craft.js resolver

interface CraftEditorContextValue {
    mode: EditorMode;
    setMode: (mode: EditorMode) => void;
    isDirty: boolean;
    setIsDirty: (dirty: boolean) => void;
    craftState: string | null;
    setCraftState: (state: string | null) => void;
}

const CraftEditorContext = createContext<CraftEditorContextValue | null>(null);

export function useCraftEditor() {
    const context = useContext(CraftEditorContext);
    if (!context) {
        throw new Error('useCraftEditor must be used within a CraftEditorProvider');
    }
    return context;
}

interface CraftEditorProviderProps {
    children: React.ReactNode;
    initialState?: string;
    onStateChange?: (state: string) => void;
}

export function CraftEditorProvider({
    children,
    initialState,
    onStateChange,
}: CraftEditorProviderProps) {
    const [mode, setMode] = useState<EditorMode>('editor');
    const [isDirty, setIsDirty] = useState(false);
    const [craftState, setCraftState] = useState<string | null>(initialState || null);

    const handleStateChange = useCallback((state: string | null) => {
        setCraftState(state);
        setIsDirty(true);
        if (state) onStateChange?.(state);
    }, [onStateChange]);

    return (
        <CraftEditorContext.Provider
            value={{
                mode,
                setMode,
                isDirty,
                setIsDirty,
                craftState,
                setCraftState: handleStateChange,
            }}
        >
            {children}
        </CraftEditorContext.Provider>
    );
}

// Re-export Craft.js components for convenience
export { Editor, Frame, Element };
