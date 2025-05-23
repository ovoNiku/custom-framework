// @ts-ignore
import {Emitter, jsx} from "../barebones";
import {Load} from "./load";

const avatar = require('../assets/avatar.jpg');
const emitter = Emitter.instance();

export const App = () => {
    emitter.on('hello', function () {
        document.querySelector('.test > bb')!.innerHTML = 'world'
    });

    return (<div className="test">
        hello, <bb>lu</bb>!
        <div><img src={avatar} alt=""/></div>
        <div><a href="/#/axe/repos">跳转</a></div>
        <hr/>
        <Load/>
    </div>);
}