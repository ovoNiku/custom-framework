// @ts-ignore
import {html, jsx} from "./barebones";

// resource
const avatar = require('./assets/avatar.jpg');
import "./css/index.css";


const _main = () => {
    return (<div className="test">
        hello, world!
        <img src={avatar} alt="" />
    </div>);
}

const root = document.createElement('div');
document.body.appendChild(root);
html.render(_main(), root);
