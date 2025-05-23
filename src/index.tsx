// @ts-ignore
import {html, jsx} from "./barebones";

// resource
const avatar = require('./assets/avatar.jpg');
const {EventEmitter} = require('events');

import "./css/index.css";
import {Router} from "./barebones/route";
import axios from "axios";

// 全局事件注册
let emitter = new EventEmitter();

const root = document.createElement('div');
root.className = 'root';
document.body.appendChild(root);


export const App = () => {

    emitter.on('hello', function () {
        document.querySelector('.test > bb')!.innerHTML = 'world'
    });

    return (<div className="test">
        hello, <bb>lu</bb>!
        <div><img src={avatar} alt=""/></div>
        <div><a href="/#/axe/repos">跳转</a></div>
        <hr/>
        <Component/>
    </div>);
}

export const Component = () => {

    emitter.on('json', function () {
        axios.get('/health.json')
            .then(resp => {
                console.log(JSON.stringify(resp.data));
                document.querySelector('.component>div')!.innerHTML = JSON.stringify(resp.data);
            })
            .catch(err => {
                console.log(err)
            })
    })

    return (<div className="component">
        I'm Component <div></div>
        <div>
            <button onClick={() => {
                emitter.emit('hello')
            }}>修改数据
            </button>
            <button onClick={() => {
                emitter.emit('json')
            }}>加载数据
            </button>
        </div>
    </div>);
}

export const User = () => {
    return (<div>user page, 返回 <a href="/#/">跳转</a></div>);
}

const IRoutes = () => {
    let router = new Router()

    const routerCallback = () => {
        let path = window.location.hash.slice(1) || '/'
        const [routeName, routeParameters, callback] = router.parse(path)
        console.log(`router parse: routeName: '${routeName}', path: '${path}'`)
        if (callback) {
            console.log('router callback')
            callback(routeParameters)
        }
    }

    window.addEventListener('load', routerCallback)
    window.addEventListener('hashchange', routerCallback)

    router.add("index", "/", () => {
        console.log('index')
        html.render(<App/>, root);
    })

    router.add("userRepoList", "/{username}/repos", (parameter: Record<string, string>) => {
        let u = parameter['username']
        console.log('username', u)
        html.render(<User/>, root);
    })
}

IRoutes()