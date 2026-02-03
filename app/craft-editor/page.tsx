'use client';

import React from 'react';
import { CraftEditorProvider } from '@/lib/craft-context';
import { CraftEditor } from '@/components/editor';

export default function CraftEditorPage() {
    const handleStateChange = (state: string) => {
        console.log('[CraftEditorPage] State changed:', state);
        // In the future, this could sync with AI context or save to backend
    };

    return (
        <div className="h-screen flex flex-col bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h1 className="text-xl font-bold text-gray-900">Craft.js Visual Editor</h1>
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                        Demo
                    </span>
                </div>
                <div className="flex items-center gap-3">
                    <button className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors">
                        Save Draft
                    </button>
                    <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        Publish
                    </button>
                </div>
            </header>

            {/* Editor */}
            <main className="flex-1 overflow-hidden">
                <CraftEditorProvider onStateChange={handleStateChange}>
                    <CraftEditor onStateChange={handleStateChange} />
                </CraftEditorProvider>
            </main>
        </div>
    );
}
