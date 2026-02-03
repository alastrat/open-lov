/**
 * JSX to Craft.js Converter
 * Parses JSX/React code and converts it to Craft.js JSON format
 */

import * as parser from '@babel/parser';
import * as t from '@babel/types';
import type { CraftJsSerializedState, CraftJsSerializedNode, NodeId } from '@/types/craftjs-json-schema';

// Generate unique node IDs
let nodeIdCounter = 0;
function generateNodeId(): NodeId {
    return `sync_${Date.now()}_${++nodeIdCounter}`;
}

/**
 * Map of HTML/JSX elements to Craft.js component types
 */
const ELEMENT_TO_COMPONENT: Record<string, string> = {
    // Layout
    'div': 'Container',
    'section': 'Section',
    'header': 'Header',
    'footer': 'Footer',
    'main': 'Container',
    'article': 'Container',
    'aside': 'Container',
    'nav': 'Container',

    // Text
    'p': 'Text',
    'span': 'Text',
    'h1': 'Text',
    'h2': 'Text',
    'h3': 'Text',
    'h4': 'Text',
    'h5': 'Text',
    'h6': 'Text',
    'label': 'Text',

    // Interactive
    'button': 'Button',
    'a': 'Button',

    // Media
    'img': 'Image',
};

/**
 * Extract text content from JSX children
 */
function extractTextContent(children: t.Node[]): string {
    let text = '';
    for (const child of children) {
        if (t.isJSXText(child)) {
            text += child.value.trim();
        } else if (t.isJSXExpressionContainer(child) && t.isStringLiteral(child.expression)) {
            text += child.expression.value;
        }
    }
    return text;
}

/**
 * Extract props from JSX attributes
 */
function extractProps(attributes: (t.JSXAttribute | t.JSXSpreadAttribute)[]): Record<string, any> {
    const props: Record<string, any> = {};

    for (const attr of attributes) {
        if (t.isJSXAttribute(attr) && t.isJSXIdentifier(attr.name)) {
            const name = attr.name.name;

            if (!attr.value) {
                props[name] = true;
            } else if (t.isStringLiteral(attr.value)) {
                props[name] = attr.value.value;
            } else if (t.isJSXExpressionContainer(attr.value)) {
                const expr = attr.value.expression;
                if (t.isStringLiteral(expr)) {
                    props[name] = expr.value;
                } else if (t.isNumericLiteral(expr)) {
                    props[name] = expr.value;
                } else if (t.isBooleanLiteral(expr)) {
                    props[name] = expr.value;
                } else if (t.isObjectExpression(expr)) {
                    props[name] = extractObjectExpression(expr);
                }
            }
        }
    }

    return props;
}

/**
 * Extract object from ObjectExpression
 */
function extractObjectExpression(expr: t.ObjectExpression): Record<string, any> {
    const obj: Record<string, any> = {};

    for (const prop of expr.properties) {
        if (t.isObjectProperty(prop)) {
            const key = t.isIdentifier(prop.key) ? prop.key.name :
                t.isStringLiteral(prop.key) ? prop.key.value : null;

            if (key) {
                if (t.isStringLiteral(prop.value)) {
                    obj[key] = prop.value.value;
                } else if (t.isNumericLiteral(prop.value)) {
                    obj[key] = prop.value.value;
                } else if (t.isBooleanLiteral(prop.value)) {
                    obj[key] = prop.value.value;
                }
            }
        }
    }

    return obj;
}

/**
 * Convert JSX element to Craft.js node
 */
function jsxElementToNode(
    element: t.JSXElement,
    parentId: NodeId,
    nodes: Record<NodeId, CraftJsSerializedNode>
): NodeId {
    const nodeId = generateNodeId();
    const opening = element.openingElement;

    // Get element name
    let elementName = '';
    if (t.isJSXIdentifier(opening.name)) {
        elementName = opening.name.name;
    } else if (t.isJSXMemberExpression(opening.name)) {
        // Handle <Foo.Bar>
        elementName = 'Container';
    }

    // Determine component type
    const isLowerCase = elementName[0] === elementName[0].toLowerCase();
    let componentType = isLowerCase
        ? (ELEMENT_TO_COMPONENT[elementName] || 'Container')
        : elementName; // Custom component, use name directly

    // Extract props
    const rawProps = extractProps(opening.attributes);
    const children = element.children || [];

    // Build Craft.js props based on component type
    const craftProps: Record<string, any> = {};

    switch (componentType) {
        case 'Text': {
            const textContent = extractTextContent(children);
            craftProps.text = textContent || rawProps.children || 'Text';
            craftProps.tagName = elementName.startsWith('h') ? elementName : 'p';
            if (rawProps.style) craftProps.style = rawProps.style;
            if (rawProps.className) {
                // Try to extract styles from className (simplified)
                craftProps.style = { ...craftProps.style };
            }
            break;
        }

        case 'Button': {
            craftProps.text = extractTextContent(children) || rawProps.children || 'Button';
            craftProps.href = rawProps.href || '#';
            craftProps.variant = 'primary';
            if (rawProps.style) craftProps.style = rawProps.style;
            break;
        }

        case 'Image': {
            craftProps.src = rawProps.src || '';
            craftProps.alt = rawProps.alt || 'Image';
            craftProps.objectFit = 'cover';
            if (rawProps.style) craftProps.style = rawProps.style;
            break;
        }

        case 'Container':
        case 'Section': {
            craftProps.flexDirection = 'column';
            craftProps.gap = 2;
            if (rawProps.style) craftProps.style = rawProps.style;
            break;
        }

        case 'Header': {
            craftProps.logoText = 'Store';
            if (rawProps.style) craftProps.style = rawProps.style;
            break;
        }

        case 'Footer': {
            if (rawProps.style) craftProps.style = rawProps.style;
            break;
        }

        default: {
            // Pass through props for unknown components
            Object.assign(craftProps, rawProps);
        }
    }

    // Process children
    const childNodeIds: NodeId[] = [];
    for (const child of children) {
        if (t.isJSXElement(child)) {
            const childId = jsxElementToNode(child, nodeId, nodes);
            childNodeIds.push(childId);
        }
    }

    // Create the node
    const node: CraftJsSerializedNode = {
        type: { resolvedName: componentType },
        isCanvas: componentType === 'Container' || componentType === 'Section',
        props: craftProps,
        displayName: componentType,
        custom: {},
        parent: parentId,
        nodes: childNodeIds,
    };

    nodes[nodeId] = node;
    return nodeId;
}

/**
 * Parse JSX code and convert to Craft.js JSON
 */
export function parseJsxToCraftjs(jsxCode: string): CraftJsSerializedState {
    nodeIdCounter = 0; // Reset counter

    // Parse the JSX
    let ast: t.File;
    try {
        ast = parser.parse(jsxCode, {
            sourceType: 'module',
            plugins: ['jsx', 'typescript'],
        });
    } catch (error) {
        console.error('Failed to parse JSX:', error);
        return createEmptyState();
    }

    const nodes: Record<NodeId, CraftJsSerializedNode> = {};

    // Create ROOT node
    const rootId = 'ROOT';
    nodes[rootId] = {
        type: { resolvedName: 'Container' },
        isCanvas: true,
        props: {
            flexDirection: 'column',
            gap: 0,
            style: { minHeight: '100vh', backgroundColor: '#ffffff' },
        },
        displayName: 'Container',
        custom: {},
        parent: null,
        nodes: [],
    };

    // Walk the AST manually to find JSX elements

    // Alternative: Walk the AST manually
    function findJSXElements(node: t.Node): t.JSXElement[] {
        const elements: t.JSXElement[] = [];

        function visit(n: t.Node) {
            if (t.isJSXElement(n)) {
                elements.push(n);
            }

            // Visit children
            for (const key of Object.keys(n)) {
                const child = (n as any)[key];
                if (Array.isArray(child)) {
                    for (const c of child) {
                        if (c && typeof c === 'object' && c.type) {
                            visit(c);
                        }
                    }
                } else if (child && typeof child === 'object' && child.type) {
                    visit(child);
                }
            }
        }

        visit(node);
        return elements;
    }

    // Find top-level JSX elements (typically in return statements)
    const allElements = findJSXElements(ast);

    // Process the first top-level element's children
    if (allElements.length > 0) {
        const rootElement = allElements[0];
        const children = rootElement.children || [];

        for (const child of children) {
            if (t.isJSXElement(child)) {
                const childId = jsxElementToNode(child, rootId, nodes);
                (nodes[rootId].nodes as NodeId[]).push(childId);
            }
        }

        // If no children were added, process the root element itself
        if ((nodes[rootId].nodes as NodeId[]).length === 0) {
            const childId = jsxElementToNode(rootElement, rootId, nodes);
            (nodes[rootId].nodes as NodeId[]).push(childId);
        }
    }

    return nodes;
}

/**
 * Create empty Craft.js state
 */
function createEmptyState(): CraftJsSerializedState {
    return {
        ROOT: {
            type: { resolvedName: 'Container' },
            isCanvas: true,
            props: {
                flexDirection: 'column',
                gap: 0,
                style: { minHeight: '100vh', backgroundColor: '#ffffff' },
            },
            displayName: 'Container',
            custom: {},
            parent: null,
            nodes: [],
        },
    };
}

/**
 * Extract JSX from a React component file
 */
export function extractJsxFromComponent(code: string): string | null {
    try {
        const ast = parser.parse(code, {
            sourceType: 'module',
            plugins: ['jsx', 'typescript'],
        });

        // Find return statement with JSX
        let jsxCode = '';

        function findReturnJsx(node: t.Node): boolean {
            if (t.isReturnStatement(node) && node.argument) {
                if (t.isJSXElement(node.argument) || t.isJSXFragment(node.argument)) {
                    const startPos = node.argument.start || 0;
                    const endPos = node.argument.end || code.length;
                    jsxCode = code.slice(startPos, endPos);
                    return true;
                }
            }

            for (const key of Object.keys(node)) {
                const child = (node as any)[key];
                if (Array.isArray(child)) {
                    for (const c of child) {
                        if (c && typeof c === 'object' && c.type) {
                            if (findReturnJsx(c)) return true;
                        }
                    }
                } else if (child && typeof child === 'object' && child.type) {
                    if (findReturnJsx(child)) return true;
                }
            }

            return false;
        }

        findReturnJsx(ast);
        return jsxCode || null;
    } catch (error) {
        console.error('Failed to extract JSX:', error);
        return null;
    }
}
