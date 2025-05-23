// @ts-ignore
import {html, jsx} from "./barebones";

// resource
const avatar = require('./assets/avatar.jpg');
import "./css/index.css";
import {Router} from "./barebones/route";
import axios from "axios";

const root = document.createElement('div');
root.className = 'root';
document.body.appendChild(root);

const state = {name: 'lu'}

const reload = (f: any) => {
    console.log('reload', f)
}

export const App = () => {
    return (<div className="test">
        hello, {state.name}!
        <div><img src={avatar} alt=""/></div>
        <div><a href="/#/axe/repos">跳转</a></div>
        <button onClick={(): void => {
            state.name = 'world!'
        }}>按钮
        </button>
        <Component name='cp'/>
    </div>);
}

export const Component = () => {
    axios.get('/health.json')
        .then(resp => {
            console.log(resp.data);
        })
        .catch(err => {
            console.log(err)
        })
    return (<div className="component">
        I'm Component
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