'use client';

import React from 'react';
import { useEditor } from '@craftjs/core';

export function SettingsPanel() {
    const { selected, actions } = useEditor((state) => {
        const currentNodeId = state.events.selected.values().next().value;
        let selected;

        if (currentNodeId) {
            selected = {
                id: currentNodeId,
                name: state.nodes[currentNodeId]?.data.displayName || state.nodes[currentNodeId]?.data.name,
                settings: state.nodes[currentNodeId]?.related?.settings,
                isDeletable: state.nodes[currentNodeId]?.id !== 'ROOT',
            };
        }

        return { selected };
    });

    const handleDelete = () => {
        if (selected?.id && selected.isDeletable) {
            actions.delete(selected.id);
        }
    };

    return (
        <div className="p-4">
            {selected ? (
                <>
                    {/* Component Header */}
                    <div className="flex items-center justify-between mb-4 pb-3 border-b">
                        <div>
                            <h3 className="font-semibold text-gray-900">{selected.name}</h3>
                            <p className="text-xs text-gray-500">Edit properties</p>
                        </div>
                        {selected.isDeletable && (
                            <button
                                onClick={handleDelete}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                                title="Delete component"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        )}
                    </div>

                    {/* Settings Content */}
                    {selected.settings && React.createElement(selected.settings as any)}
                </>
            ) : (
                <div className="text-center py-8">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                        </svg>
                    </div>
                    <h3 className="text-sm font-medium text-gray-900 mb-1">No component selected</h3>
                    <p className="text-xs text-gray-500">
                        Click on a component in the canvas to edit its properties
                    </p>
                </div>
            )}
        </div>
    );
}
