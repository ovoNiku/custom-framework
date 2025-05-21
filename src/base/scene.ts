import {Game} from "./game";

export class Scene {

    game: Game;
    elements: any[];

    protected constructor(game: Game) {
        this.game = game;
        this.elements = [];
        this.game.clearActions()
    }


    update() {
        for (let e of this.elements) {
            e.update()
        }
    }

    draw() {
        for (let e of this.elements) {
            e.draw()
        }
    }

    addElements(...elements: any[]) {
        this.elements.push(...elements)
    }


}