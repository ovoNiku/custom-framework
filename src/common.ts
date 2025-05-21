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

export function jsx<Type extends ElementType>(type: Type, props: any, ...children: any): Element<Type> {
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
