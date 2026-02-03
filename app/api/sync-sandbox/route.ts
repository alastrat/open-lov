/**
 * Sync Sandbox API
 * Handles bidirectional sync between Craft.js and sandbox files
 */

import { NextRequest, NextResponse } from 'next/server';
import { parseJsxToCraftjs, extractJsxFromComponent } from '@/lib/sync/jsxToCraftjs';
import { craftjsToComponent, applyChangesToJsx } from '@/lib/sync/craftjsToJsx';

// E2B API for sandbox file operations
const E2B_API_KEY = process.env.E2B_API_KEY;

interface SyncRequest {
    action: 'parse' | 'apply';
    sandboxId: string;
    filePath?: string;  // For parse: which file to parse
    craftjsState?: any; // For apply: the Craft.js state to apply
}

/**
 * Read a file from the sandbox
 */
async function readSandboxFile(sandboxId: string, filePath: string): Promise<string | null> {
    try {
        const response = await fetch(`https://${sandboxId}.e2b.dev/api/files?path=${encodeURIComponent(filePath)}`, {
            method: 'GET',
            headers: {
                'Accept': 'text/plain',
            },
        });

        if (!response.ok) {
            console.error(`Failed to read file: ${response.status}`);
            return null;
        }

        return await response.text();
    } catch (error) {
        console.error('Error reading sandbox file:', error);
        return null;
    }
}

/**
 * Write a file to the sandbox
 */
async function writeSandboxFile(sandboxId: string, filePath: string, content: string): Promise<boolean> {
    try {
        const response = await fetch(`https://${sandboxId}.e2b.dev/api/files`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                path: filePath,
                content: content,
            }),
        });

        return response.ok;
    } catch (error) {
        console.error('Error writing sandbox file:', error);
        return false;
    }
}

/**
 * POST /api/sync-sandbox
 * 
 * Actions:
 * - parse: Read JSX file from sandbox and convert to Craft.js JSON
 * - apply: Convert Craft.js JSON to JSX and write to sandbox
 */
export async function POST(request: NextRequest) {
    try {
        const body: SyncRequest = await request.json();
        const { action, sandboxId, filePath, craftjsState } = body;

        if (!sandboxId) {
            return NextResponse.json(
                { success: false, error: 'sandboxId is required' },
                { status: 400 }
            );
        }

        switch (action) {
            case 'parse': {
                // Parse JSX from sandbox file to Craft.js JSON
                const targetPath = filePath || 'src/App.tsx';

                const fileContent = await readSandboxFile(sandboxId, targetPath);

                if (!fileContent) {
                    return NextResponse.json(
                        { success: false, error: `Failed to read file: ${targetPath}` },
                        { status: 500 }
                    );
                }

                // Extract JSX from the component
                const jsxCode = extractJsxFromComponent(fileContent);

                if (!jsxCode) {
                    return NextResponse.json(
                        { success: false, error: 'No JSX found in file' },
                        { status: 400 }
                    );
                }

                // Convert to Craft.js JSON
                const craftjsJson = parseJsxToCraftjs(jsxCode);

                return NextResponse.json({
                    success: true,
                    craftjsState: craftjsJson,
                    sourceFile: targetPath,
                    originalCode: fileContent,
                });
            }

            case 'apply': {
                // Apply Craft.js changes to sandbox file
                if (!craftjsState) {
                    return NextResponse.json(
                        { success: false, error: 'craftjsState is required for apply action' },
                        { status: 400 }
                    );
                }

                const targetPath = filePath || 'src/App.tsx';

                // Read original file to preserve structure
                const originalContent = await readSandboxFile(sandboxId, targetPath);

                let newContent: string;

                if (originalContent) {
                    // Apply changes to existing file
                    newContent = applyChangesToJsx(originalContent, craftjsState);
                } else {
                    // Generate new component
                    newContent = craftjsToComponent(craftjsState, 'App');
                }

                // Write back to sandbox
                const success = await writeSandboxFile(sandboxId, targetPath, newContent);

                if (!success) {
                    return NextResponse.json(
                        { success: false, error: 'Failed to write file to sandbox' },
                        { status: 500 }
                    );
                }

                return NextResponse.json({
                    success: true,
                    message: 'Changes applied to sandbox',
                    filePath: targetPath,
                    newContent: newContent,
                });
            }

            default:
                return NextResponse.json(
                    { success: false, error: `Unknown action: ${action}` },
                    { status: 400 }
                );
        }
    } catch (error) {
        console.error('[sync-sandbox] Error:', error);
        return NextResponse.json(
            { success: false, error: (error as Error).message },
            { status: 500 }
        );
    }
}

/**
 * GET /api/sync-sandbox
 * Health check and info endpoint
 */
export async function GET() {
    return NextResponse.json({
        status: 'ok',
        endpoints: {
            'POST /api/sync-sandbox': {
                actions: ['parse', 'apply'],
                description: 'Sync between Craft.js and sandbox files',
            },
        },
    });
}
