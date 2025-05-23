// @ts-ignore
import {html, jsx, Router} from "./barebones";

import {App, User} from './component';

import "./css/index.css";

const root = document.createElement('div');
root.className = 'root';
document.body.appendChild(root);

const IRoutes = () => {
    let router = new Router()

    const routerCallback = () => {
        let path = window.location.hash.slice(1) || '/'
        const [routeName, routeParameters, callback] = router.parse(path)
        // console.log(`router parse: routeName: '${routeName}', path: '${path}'`)
        if (callback) {
            // console.log('router callback')
            callback(routeParameters)
        }
    }

    window.addEventListener('load', routerCallback)
    window.addEventListener('hashchange', routerCallback)

    router.add("index", "/", () => {
        // console.log('index')
        html.render(<App/>, root);
    })

    router.add("userRepoList", "/{username}/repos", (parameter: Record<string, string>) => {
        let u = parameter['username']
        html.render(<User/>, root);
    })
}

const main = (): void => {
    IRoutes()
}

main()
