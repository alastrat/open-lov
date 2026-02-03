'use client';

import React, { useCallback, useState } from 'react';
import { Editor, Frame, Element, useEditor } from '@craftjs/core';
import { craftResolver, Container } from '@/components/craftjs';
import { ComponentPalette } from './ComponentPalette';
import { SettingsPanel } from './SettingsPanel';
import { ModeToggle } from './ModeToggle';
import { AIChatPanel } from './AIChatPanel';
import { useCraftEditor } from '@/lib/craft-context';

interface CraftEditorProps {
    initialState?: string;
    onStateChange?: (state: string) => void;
}

type LeftPanelTab = 'components' | 'ai';

// Inner component to access editor context
function EditorContent({ leftTab, setLeftTab }: { leftTab: LeftPanelTab; setLeftTab: (tab: LeftPanelTab) => void }) {
    const { query, actions } = useEditor();
    const { mode } = useCraftEditor();

    return (
        <div className="flex h-full">
            {/* Left Sidebar - Component Palette or AI Chat */}
            {mode === 'editor' && (
                <div className="w-72 bg-white border-r flex flex-col">
                    {/* Tab Header */}
                    <div className="flex border-b">
                        <button
                            onClick={() => setLeftTab('components')}
                            className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${leftTab === 'components'
                                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                        >
                            Components
                        </button>
                        <button
                            onClick={() => setLeftTab('ai')}
                            className={`flex-1 px-3 py-2 text-sm font-medium transition-colors flex items-center justify-center gap-1 ${leftTab === 'ai'
                                    ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                        >
                            <SparklesIcon />
                            AI
                        </button>
                    </div>
                    {/* Tab Content */}
                    <div className="flex-1 overflow-y-auto">
                        {leftTab === 'components' ? (
                            <ComponentPalette />
                        ) : (
                            <AIChatPanel />
                        )}
                    </div>
                </div>
            )}

            {/* Main Canvas */}
            <div className="flex-1 bg-gray-100 overflow-auto">
                <div className="min-h-full p-4">
                    <div className="bg-white rounded-lg shadow-sm min-h-[600px]">
                        <Frame>
                            <Element
                                is={Container}
                                canvas
                                flexDirection="column"
                                gap={0}
                                style={{
                                    minHeight: '600px',
                                    paddingTop: 0,
                                    paddingRight: 0,
                                    paddingBottom: 0,
                                    paddingLeft: 0,
                                }}
                            />
                        </Frame>
                    </div>
                </div>
            </div>

            {/* Right Sidebar - Settings Panel */}
            {mode === 'editor' && (
                <div className="w-72 bg-white border-l overflow-y-auto">
                    <SettingsPanel />
                </div>
            )}
        </div>
    );
}

export function CraftEditor({ initialState, onStateChange }: CraftEditorProps) {
    const { mode } = useCraftEditor();
    const [leftTab, setLeftTab] = useState<LeftPanelTab>('ai'); // Default to AI tab

    const handleNodesChange = useCallback((query: any) => {
        if (onStateChange) {
            const json = query.serialize();
            onStateChange(json);
        }
    }, [onStateChange]);

    return (
        <div className="h-full flex flex-col">
            {/* Top Toolbar */}
            <div className="bg-white border-b px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-gray-900">Visual Editor</h2>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                        {mode === 'editor' ? 'Editing' : 'Preview'}
                    </span>
                </div>
                <ModeToggle />
            </div>

            {/* Editor Area */}
            <div className="flex-1 overflow-hidden">
                <Editor
                    resolver={craftResolver}
                    enabled={mode === 'editor'}
                    onNodesChange={handleNodesChange}
                >
                    <EditorContent leftTab={leftTab} setLeftTab={setLeftTab} />
                </Editor>
            </div>
        </div>
    );
}

function SparklesIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
    );
}
