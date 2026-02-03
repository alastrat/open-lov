/**
 * Craft.js to JSX Converter
 * Converts Craft.js JSON state back to JSX/React code
 */

import generate from '@babel/generator';
import * as t from '@babel/types';
import type { CraftJsSerializedState, CraftJsSerializedNode, NodeId } from '@/types/craftjs-json-schema';

/**
 * Map of Craft.js components to HTML/JSX elements
 */
const COMPONENT_TO_ELEMENT: Record<string, string> = {
    Container: 'div',
    Section: 'section',
    Header: 'header',
    Footer: 'footer',
    Text: 'p',
    Button: 'button',
    Image: 'img',
    Hero: 'section',
    ProductCard: 'div',
    ProductGrid: 'div',
    Features: 'section',
};

/**
 * Convert a value to a JSX attribute value
 */
function valueToJsxValue(value: any): t.JSXExpressionContainer | t.StringLiteral | null {
    if (typeof value === 'string') {
        return t.stringLiteral(value);
    } else if (typeof value === 'number') {
        return t.jsxExpressionContainer(t.numericLiteral(value));
    } else if (typeof value === 'boolean') {
        return t.jsxExpressionContainer(t.booleanLiteral(value));
    } else if (typeof value === 'object' && value !== null) {
        return t.jsxExpressionContainer(objectToExpression(value));
    }
    return null;
}

/**
 * Convert an object to an ObjectExpression
 */
function objectToExpression(obj: Record<string, any>): t.ObjectExpression {
    const properties: t.ObjectProperty[] = [];

    for (const [key, value] of Object.entries(obj)) {
        let valueExpr: t.Expression;

        if (typeof value === 'string') {
            valueExpr = t.stringLiteral(value);
        } else if (typeof value === 'number') {
            valueExpr = t.numericLiteral(value);
        } else if (typeof value === 'boolean') {
            valueExpr = t.booleanLiteral(value);
        } else if (typeof value === 'object' && value !== null) {
            valueExpr = objectToExpression(value);
        } else {
            continue;
        }

        properties.push(t.objectProperty(t.identifier(key), valueExpr));
    }

    return t.objectExpression(properties);
}

/**
 * Convert Craft.js node to JSX AST element
 */
function nodeToJsxElement(
    nodeId: NodeId,
    nodes: CraftJsSerializedState
): t.JSXElement | null {
    const node = nodes[nodeId];
    if (!node) return null;

    const componentType = node.type.resolvedName;
    const elementName = COMPONENT_TO_ELEMENT[componentType] || 'div';

    // Build attributes
    const attributes: t.JSXAttribute[] = [];
    const props = node.props || {};

    // Handle className
    if (props.className) {
        attributes.push(
            t.jsxAttribute(
                t.jsxIdentifier('className'),
                t.stringLiteral(props.className)
            )
        );
    }

    // Handle style
    if (props.style && Object.keys(props.style).length > 0) {
        // Convert style object to CSS-in-JS format
        const styleObj = convertStyleToCssInJs(props.style);
        attributes.push(
            t.jsxAttribute(
                t.jsxIdentifier('style'),
                t.jsxExpressionContainer(objectToExpression(styleObj))
            )
        );
    }

    // Handle component-specific props
    switch (componentType) {
        case 'Text': {
            // Text content goes as children, not attribute
            break;
        }

        case 'Button': {
            if (props.href && props.href !== '#') {
                // Use <a> tag for links
            }
            break;
        }

        case 'Image': {
            if (props.src) {
                attributes.push(
                    t.jsxAttribute(t.jsxIdentifier('src'), t.stringLiteral(props.src))
                );
            }
            if (props.alt) {
                attributes.push(
                    t.jsxAttribute(t.jsxIdentifier('alt'), t.stringLiteral(props.alt))
                );
            }
            break;
        }
    }

    // Build children
    const children: (t.JSXElement | t.JSXText | t.JSXExpressionContainer)[] = [];

    // Add text content for text-based components
    if (componentType === 'Text' && props.text) {
        children.push(t.jsxText(props.text));
    } else if (componentType === 'Button' && props.text) {
        children.push(t.jsxText(props.text));
    }

    // Add child nodes
    const childNodeIds = node.nodes || [];
    if (Array.isArray(childNodeIds)) {
        for (const childId of childNodeIds) {
            const childElement = nodeToJsxElement(childId, nodes);
            if (childElement) {
                children.push(childElement);
            }
        }
    }

    // Create the JSX element
    const openingElement = t.jsxOpeningElement(
        t.jsxIdentifier(elementName),
        attributes,
        children.length === 0
    );

    const closingElement = children.length > 0
        ? t.jsxClosingElement(t.jsxIdentifier(elementName))
        : null;

    return t.jsxElement(
        openingElement,
        closingElement,
        children,
        children.length === 0
    );
}

/**
 * Convert Craft.js style props to CSS-in-JS format
 */
function convertStyleToCssInJs(style: Record<string, any>): Record<string, any> {
    const result: Record<string, any> = {};

    for (const [key, value] of Object.entries(style)) {
        // Convert kebab-case to camelCase (though most are already camelCase)
        const camelKey = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        result[camelKey] = value;
    }

    return result;
}

/**
 * Convert Craft.js state to JSX code string
 */
export function craftjsToJsx(state: CraftJsSerializedState): string {
    // Start from ROOT node
    const rootNode = state.ROOT;
    if (!rootNode) {
        return '<div></div>';
    }

    const childNodeIds = rootNode.nodes || [];
    const children: t.JSXElement[] = [];

    if (Array.isArray(childNodeIds)) {
        for (const childId of childNodeIds) {
            const element = nodeToJsxElement(childId, state);
            if (element) {
                children.push(element);
            }
        }
    }

    // Wrap in a fragment or single div
    let rootElement: t.JSXElement | t.JSXFragment;

    if (children.length === 0) {
        rootElement = t.jsxElement(
            t.jsxOpeningElement(t.jsxIdentifier('div'), [], true),
            null,
            [],
            true
        );
    } else if (children.length === 1) {
        rootElement = children[0];
    } else {
        rootElement = t.jsxElement(
            t.jsxOpeningElement(t.jsxIdentifier('div'), [], false),
            t.jsxClosingElement(t.jsxIdentifier('div')),
            children,
            false
        );
    }

    // Generate code
    const program = t.program([
        t.expressionStatement(rootElement)
    ]);

    const output = generate(program, {
        retainLines: false,
        compact: false,
    });

    // Clean up the output (remove trailing semicolon from expression)
    return output.code.replace(/;$/, '').trim();
}

/**
 * Generate a full React component from Craft.js state
 */
export function craftjsToComponent(
    state: CraftJsSerializedState,
    componentName: string = 'GeneratedComponent'
): string {
    const jsxCode = craftjsToJsx(state);

    return `export default function ${componentName}() {
  return (
    ${jsxCode.split('\n').map((line, i) => i === 0 ? line : '    ' + line).join('\n')}
  );
}
`;
}

/**
 * Apply Craft.js changes to existing JSX code
 */
export function applyChangesToJsx(
    originalCode: string,
    craftjsState: CraftJsSerializedState
): string {
    // For now, just regenerate the JSX portion
    // In a more sophisticated implementation, we'd patch specific changes
    const newJsx = craftjsToJsx(craftjsState);

    // Find the return statement and replace its content
    const returnMatch = originalCode.match(/return\s*\(\s*([\s\S]*?)\s*\);/);

    if (returnMatch) {
        return originalCode.replace(
            returnMatch[0],
            `return (\n    ${newJsx}\n  );`
        );
    }

    // If no return found, return the JSX wrapped in a component
    return craftjsToComponent(craftjsState);
}
