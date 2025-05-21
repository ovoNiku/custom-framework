import {Game} from "./game";

export class GImage {
    game: Game;
    texture: HTMLImageElement;
    x: number;
    y: number;
    w: number;
    h: number;

    static new(...args: ConstructorParameters<typeof GImage>): GImage {
        return new this(...args)
    }

    constructor(game: Game, name: string) {
        this.game = game;
        const texture = game.textureByName(name);
        this.texture = texture;
        this.x = 0;
        this.y = 0;
        this.w = texture.width;
        this.h = texture.height;
    }

    setPosition(...pos: number[]) {
        let [x, y] = pos;
        this.x = x;
        this.y = y;
    }

    draw() {
        this.game.drawImage(this)
    }

    update() {

    }

}