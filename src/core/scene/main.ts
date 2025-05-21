import {Scene} from "../../base/scene";
import {Game} from "../../base/game";

export class SceneMain extends Scene {

    static new(...args: ConstructorParameters<typeof SceneMain>): SceneMain {
        return new this(...args)
    }

    constructor(game: Game) {
        super(game);
    }
}