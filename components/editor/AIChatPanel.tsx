'use client';

import React, { useState, useCallback } from 'react';
import { useEditor } from '@craftjs/core';
import type { CraftJsSerializedState, AIDesignResponse } from '@/types/craftjs-json-schema';

interface AIChatPanelProps {
    onDesignGenerated?: (design: CraftJsSerializedState) => void;
}

type InputMode = 'prompt' | 'url';

export function AIChatPanel({ onDesignGenerated }: AIChatPanelProps) {
    const [inputMode, setInputMode] = useState<InputMode>('prompt');
    const [prompt, setPrompt] = useState('');
    const [url, setUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastAction, setLastAction] = useState<string | null>(null);
    const { actions } = useEditor();

    const generateDesign = useCallback(async () => {
        const hasInput = inputMode === 'prompt' ? prompt.trim() : url.trim();
        if (!hasInput || isLoading) return;

        setIsLoading(true);
        setError(null);
        setLastAction(inputMode === 'prompt' ? prompt : `Cloning ${url}`);

        try {
            const body = inputMode === 'prompt'
                ? { prompt: prompt.trim(), model: 'gemini' }
                : { url: url.trim(), model: 'gemini' };

            const response = await fetch('/api/generate-craftjs-design', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            const data: AIDesignResponse = await response.json();

            if (!data.success || !data.design) {
                throw new Error(data.error || 'Failed to generate design');
            }

            console.log('[AIChatPanel] Design generated:', data.metadata);

            // Deserialize the design into Craft.js
            actions.deserialize(JSON.stringify(data.design));

            // Clear inputs after success
            if (inputMode === 'prompt') {
                setPrompt('');
            } else {
                setUrl('');
            }

            onDesignGenerated?.(data.design);

        } catch (err) {
            console.error('[AIChatPanel] Error:', err);
            setError(err instanceof Error ? err.message : 'Failed to generate design');
        } finally {
            setIsLoading(false);
        }
    }, [inputMode, prompt, url, isLoading, actions, onDesignGenerated]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            generateDesign();
        }
    }, [generateDesign]);

    const suggestions = [
        'Create a landing page for a coffee shop',
        'Design a hero section with a call to action',
        'Build a features section with 3 cards',
    ];

    const urlExamples = [
        'https://www.apple.com',
        'https://www.stripe.com',
        'https://www.notion.so',
    ];

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-3 border-b bg-gradient-to-r from-purple-50 to-blue-50">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <SparklesIcon />
                    AI Design Generator
                </h3>
                {/* Mode toggle */}
                <div className="flex gap-1 mt-2">
                    <button
                        onClick={() => setInputMode('prompt')}
                        className={`flex-1 text-xs px-2 py-1 rounded transition-colors ${inputMode === 'prompt'
                                ? 'bg-purple-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        Prompt
                    </button>
                    <button
                        onClick={() => setInputMode('url')}
                        className={`flex-1 text-xs px-2 py-1 rounded transition-colors flex items-center justify-center gap-1 ${inputMode === 'url'
                                ? 'bg-purple-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        <GlobeIcon />
                        Clone URL
                    </button>
                </div>
            </div>

            {/* Main content area */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {/* Success/Loading feedback */}
                {lastAction && !isLoading && !error && (
                    <div className="p-2 bg-green-50 border border-green-200 rounded-md">
                        <p className="text-xs text-green-700">
                            {lastAction.substring(0, 50)}...
                        </p>
                    </div>
                )}

                {/* Loading state */}
                {isLoading && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                        <div className="flex items-center gap-2">
                            <LoadingSpinner />
                            <p className="text-xs text-blue-700">
                                {inputMode === 'url'
                                    ? 'Scraping website and generating design...'
                                    : 'Generating design...'}
                            </p>
                        </div>
                        {inputMode === 'url' && (
                            <p className="text-xs text-blue-500 mt-1">This may take 15-30 seconds</p>
                        )}
                    </div>
                )}

                {/* Error display */}
                {error && (
                    <div className="p-2 bg-red-50 border border-red-200 rounded-md">
                        <p className="text-xs text-red-700">{error}</p>
                        <button
                            onClick={() => setError(null)}
                            className="text-xs text-red-600 underline mt-1"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* Quick suggestions */}
                <div className="space-y-1">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {inputMode === 'prompt' ? 'Quick prompts' : 'Example sites'}
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {(inputMode === 'prompt' ? suggestions : urlExamples).map((item, i) => (
                            <button
                                key={i}
                                onClick={() => inputMode === 'prompt' ? setPrompt(item) : setUrl(item)}
                                disabled={isLoading}
                                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 transition-colors disabled:opacity-50"
                            >
                                {item.length > 30 ? item.substring(0, 30) + '...' : item}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Input area */}
            <div className="p-3 border-t bg-gray-50">
                {inputMode === 'prompt' ? (
                    <div className="relative">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Describe your design..."
                            disabled={isLoading}
                            rows={3}
                            className="w-full px-3 py-2 pr-12 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
                        />
                        <button
                            onClick={generateDesign}
                            disabled={isLoading || !prompt.trim()}
                            className="absolute right-2 bottom-2 p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                            title="Generate design"
                        >
                            {isLoading ? <LoadingSpinner /> : <SendIcon />}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <div className="relative">
                            <input
                                type="url"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="https://example.com"
                                disabled={isLoading}
                                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
                            />
                        </div>
                        <button
                            onClick={generateDesign}
                            disabled={isLoading || !url.trim()}
                            className="w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <LoadingSpinner />
                                    Cloning...
                                </>
                            ) : (
                                <>
                                    <GlobeIcon />
                                    Clone Website
                                </>
                            )}
                        </button>
                    </div>
                )}
                <p className="text-xs text-gray-400 mt-1">
                    {inputMode === 'prompt'
                        ? 'Press Enter to generate'
                        : 'Scrapes the site and generates a visual clone'}
                </p>
            </div>
        </div>
    );
}

// Icon components
function SparklesIcon() {
    return (
        <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
    );
}

function SendIcon() {
    return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
    );
}

function GlobeIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
    );
}

function LoadingSpinner() {
    return (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
    );
}
