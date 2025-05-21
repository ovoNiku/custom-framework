import {Reconciler} from "./reconciler";

export type RefObject<T> = T;
export type RefFunction<T> = (instance: T | null) => void;
export type Ref<T> = RefObject<T> | RefFunction<T>;

export type Children = Child[];
export type Child = Element | string | boolean | number | null | undefined | Children;
export type JSXNode = Child | Children;

export type ElementPropType<Type extends ElementType> = | keyof JSX.IntrinsicElements;

export interface Element<Type extends ElementType = ElementType> {
    type: Type;
    props: ElementPropType<Type>;
}

export type ElementType<PropType extends {} = any> = | keyof JSX.IntrinsicElements;

interface HTMLIntrisicElements<Type extends HTMLElement = HTMLElement> {
    ref?: Ref<Type>;
    children?: JSXNode;
    className?: string;

    onClick?: (ev: MouseEvent & { currentTarget: Type }) => void;
}

declare global {
    namespace JSX {
        interface IntrinsicElements {
            div: HTMLIntrisicElements<HTMLDivElement> & {};
            a: HTMLIntrisicElements<HTMLAnchorElement> & {
                href: string;
                target?: string;
            };
            span: HTMLIntrisicElements<HTMLSpanElement> & {};
            img: HTMLIntrisicElements<HTMLImageElement> & {
                src?: string;
                alt?: string;
            };
            input: HTMLIntrisicElements<HTMLInputElement> & {
                type?: string;
                checked?: boolean;
                disabled?: boolean;
                value?: string;
                placeholder?: string;
                autoFocus?: boolean;

                onChange?: (ev: Event & { currentTarget: HTMLInputElement }) => void;
                onFocus?: (ev: Event & { currentTarget: HTMLInputElement }) => void;
                onBlur?: (ev: Event & { currentTarget: HTMLInputElement }) => void;
                onKeyDown?: (
                    ev: KeyboardEvent & { currentTarget: HTMLInputElement }
                ) => void;
                onInput?: (
                    ev: InputEvent & { currentTarget: HTMLInputElement }
                ) => void;
            };
            textarea: HTMLIntrisicElements<HTMLTextAreaElement> & {
                type?: string;
                checked?: boolean;
                disabled?: boolean;
                value?: string;
                placeholder?: string;
                autoFocus?: boolean;

                onChange?: (ev: Event & { currentTarget: HTMLTextAreaElement }) => void;
                onInput?: (
                    ev: InputEvent & { currentTarget: HTMLTextAreaElement }
                ) => void;
            };
            button: HTMLIntrisicElements<HTMLButtonElement> & {
                children?: JSXNode;
            };
        }

        interface IntrinsicElementInstanceType {
            div: HTMLDivElement;
            img: HTMLImageElement;
            span: HTMLSpanElement;
            input: HTMLInputElement;
            button: HTMLButtonElement;
        }
    }
}

export function jsx<Type extends ElementType>(type: Type, props?: any, ...children: any): Element<Type> {
    console.log(type, props, children)
    return {
        type: type,
        props:
        children.length > 0
            ? {
                ...props,
                children,
            }
            : props,
    }
}

const directProperties: { [key: string]: string } = {
    // direct properties.
    value: 'value',
    className: 'className',
    autoFocus: 'autofocus',
    placeholder: 'placeholder',

    // events.
    onKeyDown: 'onkeydown',
    onChange: 'onchange',
    onClick: 'onclick',
    onInput: 'oninput',
    onFocus: 'onfocus',
    onBlur: 'onblur',
};


export const html = new Reconciler<Node, HTMLElement, Text>({
    createElement(tag: string) {
        return document.createElement(tag);
    },
    createTextNode(text: string): Text {
        return document.createTextNode(text);
    },

    getChildHostContext(
        parentContext: Reconciler<Node>,
        tag: string
    ): Reconciler<Node> | null {
        return parentContext;
    },
    insertBefore(parent: HTMLElement, child: Node, before: Node | null): void {
        parent.insertBefore(child, before);
    },
    removeChild(parent: HTMLElement, child: Node): void {
        parent.removeChild(child);
    },

    setProperty(dom: HTMLElement, key: string, v: unknown): void {
        if (typeof v === 'function' || directProperties[key]) {
            (dom as any)[directProperties[key]] = v;
        } else if (key === 'checked' || key === 'disabled') {
            if (v) {
                dom.setAttribute(key, key);
            } else {
                dom.removeAttribute(key);
            }
        } else if (v == null) {
            dom.removeAttribute(key);
        } else {
            dom.setAttribute(key, v.toString());
        }
    },
    setTextContent(node: Text, text: string): void {
        node.textContent = text;
    },
});
