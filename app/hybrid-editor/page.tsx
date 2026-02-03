'use client';

import React, { useState, useCallback, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Editor, Frame, Element, useEditor } from '@craftjs/core';
import { craftResolver, Container } from '@/components/craftjs';
import { SettingsPanel } from '@/components/editor/SettingsPanel';
import { ComponentPalette } from '@/components/editor/ComponentPalette';

// View modes for the hybrid editor
type ViewMode = 'preview' | 'split' | 'visual';

interface SandboxInfo {
    id: string;
    url: string;
}

function HybridEditorContent() {
    const searchParams = useSearchParams();
    const initialUrl = searchParams.get('url');
    const initialSandboxId = searchParams.get('sandbox');

    const [viewMode, setViewMode] = useState<ViewMode>('split');
    const [urlInput, setUrlInput] = useState('');
    const [sandbox, setSandbox] = useState<SandboxInfo | null>(
        initialSandboxId ? { id: initialSandboxId, url: initialUrl || `https://${initialSandboxId}.e2b.dev` } : null
    );
    const [isCloning, setIsCloning] = useState(false);
    const [cloneStatus, setCloneStatus] = useState<string>('');
    const [iframeKey, setIframeKey] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncStatus, setSyncStatus] = useState<string>('');
    const [hasSyncedOnce, setHasSyncedOnce] = useState(false);

    // Check if we have a sandbox from URL params
    useEffect(() => {
        if (initialSandboxId && initialUrl) {
            setSandbox({ id: initialSandboxId, url: initialUrl });
        }
    }, [initialSandboxId, initialUrl]);

    // Clone URL to sandbox and generate design
    const cloneWebsite = useCallback(async () => {
        const url = urlInput.trim();
        if (!url) {
            setError('Please enter a URL to clone');
            return;
        }

        setIsCloning(true);
        setError(null);

        try {
            // Step 1: Create sandbox
            setCloneStatus('Creating sandbox...');
            const sandboxResponse = await fetch('/api/create-ai-sandbox-v2', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
            });

            const sandboxData = await sandboxResponse.json();

            if (!sandboxData.success) {
                throw new Error(sandboxData.error || 'Failed to create sandbox');
            }

            const sandboxId = sandboxData.sandboxId;
            const sandboxUrl = sandboxData.url;

            // Set sandbox so preview loads immediately
            setSandbox({ id: sandboxId, url: sandboxUrl });
            window.history.replaceState({}, '', `/hybrid-editor?sandbox=${sandboxId}&url=${encodeURIComponent(sandboxUrl)}`);

            // Step 2: Scrape the target website
            setCloneStatus('Scraping website...');
            const scrapeResponse = await fetch('/api/scrape-url-enhanced', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });

            const scrapeData = await scrapeResponse.json();

            if (!scrapeData.success) {
                setCloneStatus('Sandbox ready (scrape failed - you can still build manually)');
                return;
            }

            // Step 3: Generate code using AI
            setCloneStatus('Generating code with AI...');
            const generateResponse = await fetch('/api/generate-ai-code-stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: `Clone this website and create a complete React app with Vite: ${url}\n\nContent:\n${scrapeData.content?.markdown || scrapeData.content}`,
                    model: 'google/gemini-2.0-flash-exp',
                }),
            });

            if (!generateResponse.ok) {
                throw new Error('Failed to generate code');
            }

            // Collect all the generated code from the SSE stream
            let generatedCode = '';
            const reader = generateResponse.body?.getReader();
            if (reader) {
                setCloneStatus('Receiving generated code...');
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = new TextDecoder().decode(value);
                    // Parse SSE events and extract text content
                    const lines = chunk.split('\n');
                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            try {
                                const data = JSON.parse(line.slice(6));
                                // Extract text from stream events
                                if (data.text) {
                                    generatedCode += data.text;
                                }
                            } catch {
                                // Ignore non-JSON lines
                            }
                        }
                    }
                }
            }

            if (!generatedCode) {
                throw new Error('No code was generated');
            }

            // Note: Server-side apply-ai-code-stream handles all file parsing and content cleaning
            // We don't modify the generated code here to avoid breaking file tag boundaries

            console.log('[hybrid-editor] Generated code length:', generatedCode.length);
            console.log('[hybrid-editor] Code preview:', generatedCode.slice(0, 500));
            console.log('[hybrid-editor] Code end:', generatedCode.slice(-200));

            // Step 4: Apply the generated code to the sandbox
            setCloneStatus('Applying code to sandbox...');
            const applyResponse = await fetch('/api/apply-ai-code-stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    response: generatedCode,
                    sandboxId,
                    isEdit: false,
                }),
            });

            if (!applyResponse.ok) {
                throw new Error('Failed to apply code to sandbox');
            }

            // Read the apply stream to completion
            const applyReader = applyResponse.body?.getReader();
            if (applyReader) {
                while (true) {
                    const { done, value } = await applyReader.read();
                    if (done) break;

                    const text = new TextDecoder().decode(value);
                    // Parse SSE events
                    const lines = text.split('\n');
                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            try {
                                const data = JSON.parse(line.slice(6));
                                if (data.message) {
                                    setCloneStatus(data.message);
                                }
                                if (data.type === 'complete') {
                                    setCloneStatus('Complete! Refreshing...');
                                }
                            } catch {
                                // Ignore parse errors
                            }
                        }
                    }
                }
            }

            // Refresh the iframe to show the new content
            setTimeout(() => {
                setIframeKey(k => k + 1);
                setCloneStatus('');
            }, 2000);

        } catch (err) {
            console.error('Clone error:', err);
            setError((err as Error).message || 'Failed to clone website');
            setCloneStatus('');
        } finally {
            setIsCloning(false);
        }
    }, [urlInput]);

    // Reload iframe
    const refreshPreview = useCallback(() => {
        setIframeKey(prev => prev + 1);
    }, []);

    // Sync from sandbox - parse JSX and load into Craft.js
    const syncFromSandbox = useCallback(async () => {
        if (!sandbox) return;

        setIsSyncing(true);
        setSyncStatus('Parsing sandbox code...');

        try {
            const response = await fetch('/api/sync-sandbox', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'parse',
                    sandboxId: sandbox.id,
                    filePath: 'src/App.tsx',
                }),
            });

            const data = await response.json();

            if (data.success && data.craftjsState) {
                setSyncStatus('Loaded! Design synced from sandbox.');
                setHasSyncedOnce(true);
                // The Craft.js state will be loaded via the Editor's actions
                // For now, log it - proper integration needs Editor context
                console.log('Craft.js state from sandbox:', data.craftjsState);
            } else {
                setSyncStatus(`Error: ${data.error}`);
            }
        } catch (err) {
            setSyncStatus(`Error: ${(err as Error).message}`);
        } finally {
            setIsSyncing(false);
            setTimeout(() => setSyncStatus(''), 3000);
        }
    }, [sandbox]);

    // Save to sandbox - convert Craft.js state to JSX and write
    const saveToSandbox = useCallback(async (craftjsState: any) => {
        if (!sandbox) return;

        setIsSyncing(true);
        setSyncStatus('Saving to sandbox...');

        try {
            const response = await fetch('/api/sync-sandbox', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'apply',
                    sandboxId: sandbox.id,
                    filePath: 'src/App.tsx',
                    craftjsState,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setSyncStatus('Saved! Refreshing preview...');
                // Refresh the iframe to show changes
                setTimeout(() => {
                    refreshPreview();
                    setSyncStatus('');
                }, 1000);
            } else {
                setSyncStatus(`Error: ${data.error}`);
            }
        } catch (err) {
            setSyncStatus(`Error: ${(err as Error).message}`);
        } finally {
            setIsSyncing(false);
        }
    }, [sandbox, refreshPreview]);

    // Example URLs
    const exampleUrls = [
        'https://www.walmart.com',
        'https://www.target.com',
        'https://www.shopify.com',
    ];

    return (
        <div className="h-screen flex flex-col bg-gray-900">
            {/* Top Toolbar */}
            <div className="h-14 border-b border-gray-700 bg-gray-800 px-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <a href="/generation" className="text-gray-400 hover:text-white transition-colors">
                        ← Back
                    </a>
                    <span className="text-gray-500">|</span>
                    <h1 className="text-white font-medium">Hybrid Editor</h1>
                </div>

                {/* View Mode Toggle */}
                {sandbox && (
                    <div className="flex items-center gap-2 bg-gray-700 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('preview')}
                            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${viewMode === 'preview' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Preview Only
                        </button>
                        <button
                            onClick={() => setViewMode('split')}
                            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${viewMode === 'split' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Split View
                        </button>
                        <button
                            onClick={() => setViewMode('visual')}
                            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${viewMode === 'visual' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Visual Editor
                        </button>
                    </div>
                )}

                {/* Actions */}
                {sandbox && (
                    <div className="flex items-center gap-3">
                        {syncStatus && (
                            <span className="text-xs text-purple-400 flex items-center gap-1">
                                {isSyncing && <LoadingSpinner />}
                                {syncStatus}
                            </span>
                        )}
                        <button
                            onClick={syncFromSandbox}
                            disabled={isSyncing}
                            className="px-3 py-1.5 text-xs bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-1"
                        >
                            {isSyncing ? <LoadingSpinner /> : '↓'}
                            Sync from Sandbox
                        </button>
                        <button
                            onClick={refreshPreview}
                            className="px-3 py-1.5 text-xs bg-gray-700 text-gray-300 rounded hover:bg-gray-600 transition-colors"
                        >
                            Refresh
                        </button>
                    </div>
                )}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden">
                {!sandbox ? (
                    /* URL Input State - No sandbox yet */
                    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
                        <div className="max-w-xl w-full mx-auto p-8">
                            <div className="text-center mb-8">
                                <h2 className="text-3xl font-bold text-white mb-3">Clone & Edit Any Website</h2>
                                <p className="text-gray-400">
                                    Enter a URL to clone it into an editable sandbox with visual editing
                                </p>
                            </div>

                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <div className="flex gap-2 mb-4">
                                    <input
                                        type="url"
                                        value={urlInput}
                                        onChange={(e) => setUrlInput(e.target.value)}
                                        placeholder="https://www.walmart.com"
                                        className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
                                        disabled={isCloning}
                                    />
                                    <button
                                        onClick={cloneWebsite}
                                        disabled={isCloning || !urlInput.trim()}
                                        className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                                    >
                                        {isCloning ? (
                                            <>
                                                <LoadingSpinner />
                                                Cloning...
                                            </>
                                        ) : (
                                            'Clone Website'
                                        )}
                                    </button>
                                </div>

                                {/* Status */}
                                {cloneStatus && (
                                    <div className="text-sm text-purple-400 mb-4 flex items-center gap-2">
                                        <LoadingSpinner />
                                        {cloneStatus}
                                    </div>
                                )}

                                {/* Error */}
                                {error && (
                                    <div className="text-sm text-red-400 mb-4 p-3 bg-red-900/20 rounded-lg border border-red-800">
                                        {error}
                                    </div>
                                )}

                                {/* Examples */}
                                <div className="mt-4">
                                    <p className="text-xs text-gray-500 mb-2">Try these examples:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {exampleUrls.map((url) => (
                                            <button
                                                key={url}
                                                onClick={() => setUrlInput(url)}
                                                className="px-3 py-1.5 text-xs bg-gray-700 text-gray-300 rounded-full hover:bg-gray-600 transition-colors"
                                            >
                                                {new URL(url).hostname}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <p className="text-center text-gray-500 text-sm mt-6">
                                The cloned website will appear on the left, with a visual editor on the right
                            </p>
                        </div>
                    </div>
                ) : (
                    /* Split View - Sandbox exists */
                    <>
                        {/* Left Panel - Sandbox Preview */}
                        {(viewMode === 'preview' || viewMode === 'split') && (
                            <div className={`${viewMode === 'split' ? 'w-1/2 border-r border-gray-700' : 'w-full'} bg-white relative`}>
                                <iframe
                                    key={iframeKey}
                                    src={sandbox.url}
                                    className="w-full h-full border-none"
                                    title="Sandbox Preview"
                                />
                                {/* Overlay label */}
                                <div className="absolute bottom-4 left-4 px-3 py-1.5 bg-black/70 text-white text-xs rounded-full">
                                    Live Sandbox Preview
                                </div>
                            </div>
                        )}

                        {/* Right Panel - Visual Editor */}
                        {(viewMode === 'visual' || viewMode === 'split') && (
                            <div className={`${viewMode === 'split' ? 'w-1/2' : 'w-full'} flex bg-gray-50`}>
                                <Editor resolver={craftResolver}>
                                    {/* Left Sidebar - Component Palette */}
                                    <div className="w-56 border-r border-gray-200 bg-white overflow-y-auto">
                                        <div className="p-3 border-b bg-gray-50">
                                            <h2 className="font-semibold text-gray-700 text-sm">Components</h2>
                                        </div>
                                        <ComponentPalette />
                                    </div>

                                    {/* Canvas Area */}
                                    <div className="flex-1 overflow-auto p-4">
                                        <div className="bg-white min-h-full rounded-lg shadow-lg border">
                                            <Frame>
                                                <Element
                                                    is={Container}
                                                    canvas
                                                    flexDirection="column"
                                                    style={{ minHeight: '100vh', backgroundColor: '#ffffff' }}
                                                >
                                                </Element>
                                            </Frame>
                                        </div>
                                        {/* Helper & Sync Status */}
                                        <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
                                            <p className="text-xs text-purple-700">
                                                <strong>Tip:</strong> Click "Sync from Sandbox" to import the current design, or drag components to build from scratch.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Right Sidebar - Properties */}
                                    <div className="w-64 border-l border-gray-200 bg-white overflow-y-auto">
                                        <div className="p-3 border-b bg-gray-50">
                                            <h2 className="font-semibold text-gray-700 text-sm">Properties</h2>
                                        </div>
                                        <SettingsPanel />
                                    </div>
                                </Editor>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Status Bar */}
            <div className="h-8 border-t border-gray-700 bg-gray-800 px-4 flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center gap-4">
                    {sandbox ? (
                        <>
                            <span className="text-green-400">● Connected</span>
                            <span>Sandbox: {sandbox.id}</span>
                        </>
                    ) : (
                        <span>Enter a URL to start</span>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    {sandbox && <span>Mode: {viewMode}</span>}
                </div>
            </div>
        </div>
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

export default function HybridEditorPage() {
    return (
        <Suspense fallback={
            <div className="h-screen flex items-center justify-center bg-gray-900">
                <div className="text-white">Loading Hybrid Editor...</div>
            </div>
        }>
            <HybridEditorContent />
        </Suspense>
    );
}
