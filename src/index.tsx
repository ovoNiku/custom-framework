export * from './common';

import {jsx} from "./common";

// resource
const avatar = require('./assets/avatar.jpg');
import "./css/index.css";


const _main = (): void => {
    return (<div className="test">
        hello, world!
        <img src={avatar} alt="" />
    </div>);
}

_main()
