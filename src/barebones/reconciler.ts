import {Child, Element} from './common';

export interface ReconcilerHost<
    NodeType = unknown,
    ElementType extends NodeType = NodeType,
    TextNodeType extends NodeType = NodeType
> {
    createElement(tag: string): ElementType;
    createTextNode(text: string): TextNodeType;

    insertBefore(parent: ElementType, child: NodeType, before: NodeType | null): void;
    removeChild(parent: ElementType, child: NodeType): void;

    setProperty(node: ElementType, key: string, value: unknown): void;
}

export class Reconciler<NodeType = unknown,
                        ElementType extends NodeType = NodeType,
                        TextNodeType extends NodeType = NodeType> {

    constructor(readonly host: ReconcilerHost<NodeType, ElementType, TextNodeType>) {}

    domFromChild(el: Child): ElementType | TextNodeType {
        // console.log('dom-from-child', el)
        if (typeof el === 'boolean' || typeof el === 'string' || typeof el === 'number') {
            return this.host.createTextNode(el.toString());
        } else {
            const e = (el as Element);
            let node = this.host.createElement(e.type);
            const props = e.props;
            if (props) {
                for (const key of Object.keys(props)) {
                    const value = props[key as any];
                    if (key === 'className') {
                        this.host.setProperty(node, 'class', value);
                    } else if (key === 'children') {
                        let before = null;
                        for (let ch of props[key as any]) {
                            let child = this.domFromChild(ch);
                            this.host.insertBefore(node, child, null);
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
    render(el: Child, parent: ElementType, before: NodeType | null = null): void {
        // console.log('render', el, parent, before)
        // 不同 route 切换时, 至少需要更新一次组件
        this.unmount(parent);
        this.mount(parent, el);
    }

    private mount(parent: ElementType, el: Child): void {
        const dom = this.domFromChild(el)
        this.host.insertBefore(parent, dom, null);
    }

    private unmount(parent: ElementType) {
        // unmount all child
        let htmlParent = (<HTMLElement>parent)
        for (let child of Array.from(htmlParent.childNodes)) {
            htmlParent.removeChild(child);
        }
    }
}