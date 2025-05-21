const box2d = require('box2d-html5');

import {GameResource} from "./base/resource";
import {Game} from './base/game';
import {Scene} from "./base/scene";
import {SceneMain} from "./core/scene/main";

// resource
const avatar = require('./assets/avatar.jpg');
import "./css/index.css";

console.log('=========box2d ref:', box2d);

const _main = (): void => {

    const images = {
        avatar: avatar,
    }
    console.log('pic', avatar)

    const gr: GameResource = GameResource.new(images, {})
    Game.new(25, gr, (game: Game): void => {
        const s: Scene = SceneMain.new(game)
        game.runWithScene(s)
    })
}

_main()
