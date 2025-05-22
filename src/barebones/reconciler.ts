import {Child, Element, html} from './common';

export interface ReconcilerHost<
    NodeType = unknown,
    ElementType extends NodeType = NodeType,
    TextNodeType extends NodeType = NodeType
> {
    createElement(tag: string): ElementType;
    createTextNode(text: string): TextNodeType;

    insertBefore(
        parent: ElementType,
        child: NodeType,
        before: NodeType | null
    ): void;
    removeChild(parent: ElementType, child: NodeType): void;

    setProperty(node: ElementType, key: string, value: unknown): void;
}

export class Reconciler<
    NodeType = unknown,
    ElementType extends NodeType = NodeType,
    TextNodeType extends NodeType = NodeType
> {
    constructor(
        readonly host: ReconcilerHost<NodeType, ElementType, TextNodeType>
    ) {}

    domFromChild(el: Child): ElementType | TextNodeType {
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
                        this.host.setProperty(node, 'class', value);
                    } else if (key === 'children') {
                        let before = null;
                        for (let ch of props[key as any]) {
                            let child = this.domFromChild(ch)
                            this.host.insertBefore(node, child, null)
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
        let htmlParent = (<HTMLElement>parent)
        if (htmlParent.firstChild) {
            htmlParent.removeChild(htmlParent.firstChild)
        }
        const dom = this.domFromChild(el)
        this.host.insertBefore(parent, dom, null)
    }
}