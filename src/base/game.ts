import {GameResource} from "./resource";
import {Scene} from "./scene";
import {GImage} from "./image";

export class Game {

    fps: number;
    resource: GameResource;
    startCallback: Function;

    actions: any;
    keydowns: any;
    canvas: HTMLCanvasElement;
    private context: CanvasRenderingContext2D;

    scene: Scene | undefined;

    static new(...args: ConstructorParameters<typeof Game>): Game {
        return new this(...args)
    }

    constructor(fps: number, resource: GameResource, startCallback: Function) {
        this.fps = fps;
        this.resource = resource;
        this.startCallback = startCallback;

        this.actions = {}
        this.keydowns = {}

        this.canvas = document.querySelector('#canvas')!
        this.context = this.canvas!.getContext('2d')!

        const self = this;
        window.addEventListener('keydown', (event: KeyboardEvent): void => {
            self.keydowns[event.key] = 'down'
        })
        window.addEventListener('keyup', (event: KeyboardEvent): void => {
            self.keydowns[event.key] = 'up'
        })

        self.init()
    }

    init(): void {
        const self = this;
        this.resource.resourceLoad(function (): void {
            self._start();
        });
    }

    runWithScene(scene: Scene): void {
        const g = this
        g.replaceScene(scene)
        setTimeout(function () {
            g._runLoop()
        }, 1000 / g.fps)
    }

    replaceScene(scene: Scene): void {
        this.scene = scene;
    }

    private _runLoop(): void {
        const g = this
        const actions: string[] = Object.keys(g.actions)

        for (let i: number = 0; i < actions.length; i++) {
            let key: string = actions[i]
            let status = g.keydowns[key]
            // 区分注册事件的状态
            if (status == 'down') {
                g.actions[key]('down')
            } else if (status == 'up') {
                g.actions[key]('up')
                // 删除这个状态
                delete g.keydowns[key]
            }
        }
        g.update()
        g.context.clearRect(0, 0, g.canvas.width, g.canvas.height)
        g.draw()
        setTimeout(function (): void {
            g._runLoop()
        }, 1000 / g.fps)
    }

    private _start(): void {
        this.startCallback(this);
    }

    private update(): void {
        this.scene?.update()
    }

    private draw(): void {
        this.scene?.draw()
    }

    drawImage(image: GImage) {
        this.context.drawImage(image.texture, image.x, image.y);
    }

    clearActions() {
        let g = this
        g.actions = []
        g.keydowns = []
    }

    textureByName(name: string): HTMLImageElement {
        const g = this
        return g.resource.images[name]
    }
}