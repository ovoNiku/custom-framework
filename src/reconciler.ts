import {Child, Element} from './common';

export interface ReconcilerHost<
    NodeType = unknown,
    ElementType extends NodeType = NodeType,
    TextNodeType extends NodeType = NodeType
> {
    createElement(tag: string): ElementType;
    createTextNode(text: string): TextNodeType;

    getChildHostContext?(
        parentContext: Reconciler,
        tag: string
    ): Reconciler<NodeType> | null;
    insertBefore(
        parent: ElementType,
        child: NodeType,
        before: NodeType | null
    ): void;
    removeChild(parent: ElementType, child: NodeType): void;

    setProperty(node: ElementType, key: string, value: unknown): void;
    setTextContent(node: TextNodeType, text: string): void;
}

export class Reconciler<
    NodeType = unknown,
    ElementType extends NodeType = NodeType,
    TextNodeType extends NodeType = NodeType
> {
    constructor(
        readonly host: ReconcilerHost<NodeType, ElementType, TextNodeType>
    ) {}

    domFromChild(el: Child,
                 parent: ElementType,
                 before: NodeType | null = null): ElementType | TextNodeType {
        if (typeof el === 'string' || typeof el === 'number') {
            return this.host.createTextNode(el.toString());
        } else {
            const e = (el as Element)
            let node = this.host.createElement(e.type)
            const props = e.props;
            if (props) {
                for (const key of Object.keys(props)) {
                    const value = props[key as any];
                    if (key === 'className') {
                        this.host.setProperty(node, 'class', `.${value}`);
                    } else if (key === 'children') {
                        let before = null;
                        for (let ch of props[key as any]) {
                            let child = this.domFromChild(ch, node, before)
                            this.host.insertBefore(node, child, before)
                            before = child
                        }
                    } else {
                        this.host.setProperty(node, key, value);
                    }
                }
            }
            return node;
        }
    }
    render(
        el: Child,
        parent: ElementType,
        before: NodeType | null = null
    ) {
        console.log('render', el, parent, before)
        const dom = this.domFromChild(el, parent, before)
        this.host.insertBefore(parent, dom, before)
    }
}