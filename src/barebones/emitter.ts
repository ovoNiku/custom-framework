import {EventEmitter} from "events";

export class Emitter {
    emitter: EventEmitter;
    event: string[];
    static _instance: Emitter | null = null;

    static instance(): Emitter {
        if (Emitter._instance === null) {
            Emitter._instance = new Emitter();
        }
        return Emitter._instance;
    }

    constructor() {
        this.emitter = new EventEmitter();
        this.event = [];
    }

    on(event: string, listener: (...args: any[]) => void): void {
        // 不支持重复注册
        if (this.event.indexOf(event) > -1) {
            return;
        } else {
            this.emitter.on(event, listener);
            this.event.push(event);
        }
    }

    emit(event: string): void {
        this.emitter.emit(event);
    }
}