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

export function jsx<Type extends ElementType>(type: Type, props?: any, ...children: any): Element<Type> {
    // console.log('jsx', typeof type, type, props, children)
    if (typeof type == 'function') {
        // 函数组件 Function Component
        // 注意: 不支持函数组件声明的时候填写 props 和 child
        // 这里的操作就是把函数组件的函数执行一下...
        const fc = type as Function
        return fc()
    }else {
        return {
            type: type,
            props:
                children.length > 0
                    ? {...props, children,}
                    : props,
        }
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
    createElement(tag: string): HTMLElement {
        return document.createElement(tag);
    },
    createTextNode(text: string): Text {
        return document.createTextNode(text);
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
});
