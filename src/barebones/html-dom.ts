import {JSXNode, Ref} from "./common";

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
            bb: HTMLIntrisicElements<HTMLBaseElement> & {};
            hr: HTMLIntrisicElements<HTMLBaseElement> & {};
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