import {EventEmitter} from "events";

export class Emitter {

    static _instance: EventEmitter | null = null;

    static instance(): EventEmitter {
        if (Emitter._instance === null) {
            Emitter._instance = new EventEmitter();
        }
        return Emitter._instance;
    }
}