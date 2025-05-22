/* -------------------------------------------------------------------------- */
/*                                   选项配置                                   */
/* -------------------------------------------------------------------------- */
interface RouterOptions {
    // 使用正则匹配 path 中的参数
    parameterPlaceholderRE?: RegExp,
    // 参数最长字符数量
    // maximumParameterValueLength?: number,
    parameterValueEncoder?: (decodedValue: string) => string
    parameterValueDecoder?: (encodedValue: string) => string
}

const defaultRouterOptions  = {
    // 默认按照 /{id}/ 的格式匹配参数
    parameterPlaceholderRE: /\{(.*?)\}/gu,
    // maximumParameterValueLength: 20,
    parameterValueEncoder: (decodedValue: string) => encodeURIComponent(decodedValue),
    parameterValueDecoder: (encodedValue: string) => decodeURIComponent(encodedValue),
}

/* -------------------------------------------------------------------------- */
/*                                    匹配函数                                    */
/* -------------------------------------------------------------------------- */

// function*  表示这个函数是一个生成器
const parseTemplateParts = function* (
    routeTemplate: string,
    parameterPlaceholderRE: RegExp,
) {
    // 按照正则匹配多次
    if (!parameterPlaceholderRE.global) {
        throw new Error("regular expression needs to be global")
    }

    let match
    let offsetIndex = 0
    while ((match = parameterPlaceholderRE.exec(routeTemplate)) != null) {
        yield routeTemplate.substring(
            offsetIndex,
            parameterPlaceholderRE.lastIndex - match[0].length,
        )
        yield match[1]
        offsetIndex = parameterPlaceholderRE.lastIndex
    }
    yield routeTemplate.substring(offsetIndex)
}

// 把匹配结果成对返回 [restPath, parameterName]
const parseTemplatePairs = function* (
    routeTemplate: string,
    parameterPlaceholderRE: RegExp,
) {
    const parts = parseTemplateParts(routeTemplate, parameterPlaceholderRE)

    let index = 0
    let parameter: string | null = null
    for (const part of parts) {
        if (index % 2 === 0) {
            yield [part, parameter] as const
        }
        else {
            parameter = part
        }
        index++
    }
}

/* -------------------------------------------------------------------------- */
/*                                    util                                    */
/* -------------------------------------------------------------------------- */
// 找到两个字符串相同部分的最大长度
const findCommonPrefixLength = (stringLeft: string, stringRight: string) => {
    const length = Math.min(stringLeft.length, stringRight.length)
    let index
    for (index = 0; index < length; index++) {
        const charLeft = stringLeft.charAt(index)
        const charRight = stringRight.charAt(index)
        if (charLeft !== charRight) {
            break
        }
    }
    return index
}

/* -------------------------------------------------------------------------- */
/*                                 Route node                                 */
/* -------------------------------------------------------------------------- */
// 用树状结构表示 path
class RouteNode<K extends string | number> {

    constructor(
        public anchor = "",
        public hasParameter = false,
        public routeKey: K | null = null,
        public routeParameterNames = new Array<string>(),
    ) {

    }

    private parent: RouteNode<K> | null = null

    private readonly children = new Array<RouteNode<K>>()

    private addChild(childNode: RouteNode<K>) {
        if (childNode.parent === this) {
            throw new Error("cannot add childNode to self")
        }

        if (childNode.parent != null) {
            throw new Error("childNode already has parent")
        }

        childNode.parent = this
        this.children.push(childNode)
    }

    private removeChild(childNode: RouteNode<K>) {
        const childIndex = this.children.indexOf(childNode)

        if (childNode.parent !== this || childIndex < 0) {
            throw new Error("childNode is not a child of this node")
        }

        childNode.parent = null
        this.children.splice(childIndex, 1)
    }

    countChildren() {
        return this.children.length
    }

    // 插入新的 node
    insert(
        routeKey: K,
        routeTemplate: string,
        parameterPlaceholderRE: RegExp,
    ) {
        const pairs = [...parseTemplatePairs(routeTemplate, parameterPlaceholderRE)]

        const routeParameterNames = pairs.
        map(([, parameterName]) => parameterName).
        filter(parameterName => parameterName) as string[]

        let currentNode: RouteNode<K> = this
        for (let index = 0; index < pairs.length; index++) {
            const [anchor, parameterName] = pairs[Number(index)]
            const hasParameter = parameterName != null

            const [commonPrefixLength, childNode] = currentNode.findSimilarChild(anchor, hasParameter)

            currentNode = currentNode.merge(
                childNode,
                anchor,
                hasParameter,
                index === pairs.length - 1 ? routeKey : null,
                routeParameterNames,
                commonPrefixLength,
            )
        }

        return currentNode
    }

    // 根据 path 匹配返回路由, [routerName, parameterNames, parameterValues]
    parse(
        path: string,
    ): [K | null, string[], string[]] {
        const parameterValues = new Array<string>()

        // 有动态参数根据 anchor 提取参数值
        if (this.hasParameter) {
            if (path.length === 0) {
                return [null, [], []]
            }

            const index = this.anchor.length === 0 ?
                path.length :
                path.indexOf(this.anchor)

            if (index < 0) {
                return [null, [], []]
            }

            // get the parameter value
            const value = path.substring(0, index)

            // remove the matches part from the path
            path = path.substring(index + this.anchor.length)

            parameterValues.push(value)
        }
        else {
            // 没有动态参数根据 anchor 匹配
            if (!path.startsWith(this.anchor)) {
                return [null, [], []]
            }

            path = path.substring(this.anchor.length)
        }

        // 优先返回子路由的匹配结果
        for (const childNode of this.children) {
            // find a route in every child node
            const [childRouteKey, childRouteParameterNames, childParameterValues] = childNode.parse(
                path,
                // maximumParameterValueLength,
            )

            if (childRouteKey != null) {
                return [
                    childRouteKey,
                    childRouteParameterNames,
                    [
                        ...parameterValues,
                        ...childParameterValues,
                    ],
                ]
            }
        }

        // 有路由名字但没有 path 直接返回
        if (this.routeKey != null && path.length === 0) {
            return [
                this.routeKey,
                this.routeParameterNames,
                parameterValues,
            ]
        }

        // we did not find a route :-(
        return [null, [], []]
    }

    // 根据 参数值返回完整 path
    stringify(
        parameterValues: string[],
    ) {
        let parameterIndex = parameterValues.length
        let path = ""
        let currentNode: RouteNode<K> | null = this
        while (currentNode != null) {
            path = currentNode.anchor + path
            if (currentNode.hasParameter) {
                parameterIndex--
                const value = parameterValues[Number(parameterIndex)]
                path = value + path
            }
            currentNode = currentNode.parent
        }
        return path
    }

    private merge(
        childNode: RouteNode<K> | null,
        anchor: string,
        hasParameter: boolean,
        routeKey: K | null,
        routeParameterNames: string[],
        commonPrefixLength: number,
    ) {
        if (childNode == null) {
            return this.mergeNew(
                anchor,
                hasParameter,
                routeKey,
                routeParameterNames,
            )
        }

        const commonPrefix = childNode.anchor.substring(0, commonPrefixLength)

        if (childNode.anchor === anchor) {
            return this.mergeJoin(
                childNode,
                routeKey,
                routeParameterNames,
            )
        }
        else if (childNode.anchor === commonPrefix) {
            return this.mergeAddToChild(
                childNode,
                anchor,
                hasParameter,
                routeKey,
                routeParameterNames,
                commonPrefixLength,
            )
        }
        else if (anchor === commonPrefix) {
            return this.mergeAddToNew(
                childNode,
                anchor,
                hasParameter,
                routeKey,
                routeParameterNames,
                commonPrefixLength,
            )
        }
        else {
            return this.mergeIntermediate(
                childNode,
                anchor,
                hasParameter,
                routeKey,
                routeParameterNames,
                commonPrefixLength,
            )
        }
    }
    private mergeNew(
        anchor: string,
        hasParameter: boolean,
        routeKey: K | null,
        routeParameterNames: string[],
    ) {
        const newNode = new RouteNode(
            anchor,
            hasParameter,
            routeKey,
            routeParameterNames,
        )
        this.addChild(newNode)
        this.children.sort((a, b) => a.compare(b))
        return newNode
    }
    private mergeJoin(
        childNode: RouteNode<K>,
        routeKey: K | null,
        routeParameterNames: string[],
    ) {
        if (
            childNode.routeKey != null &&
            routeKey != null
        ) {
            throw new Error("ambiguous route")
        }

        if (childNode.routeKey == null) {
            childNode.routeKey = routeKey
            childNode.routeParameterNames = routeParameterNames
        }

        childNode.parent?.children.sort((a, b) => a.compare(b))
        return childNode
    }
    private mergeIntermediate(
        childNode: RouteNode<K>,
        anchor: string,
        hasParameter: boolean,
        routeKey: K | null,
        routeParameterNames: string[],
        commonPrefixLength: number,
    ) {
        this.removeChild(childNode)

        const newNode = new RouteNode<K>(
            anchor.substring(commonPrefixLength),
            false,
            routeKey,
            routeParameterNames,
        )

        childNode.anchor = childNode.anchor.substring(commonPrefixLength)
        childNode.hasParameter = false

        const intermediateNode = new RouteNode<K>(
            anchor.substring(0, commonPrefixLength),
            hasParameter,
        )
        intermediateNode.addChild(childNode)
        intermediateNode.addChild(newNode)

        this.addChild(intermediateNode)

        this.children.sort((a, b) => a.compare(b))
        intermediateNode.children.sort((a, b) => a.compare(b))

        return newNode
    }
    private mergeAddToChild(
        childNode: RouteNode<K>,
        anchor: string,
        hasParameter: boolean,
        routeKey: K | null,
        routeParameterNames: string[],
        commonPrefixLength: number,
    ): RouteNode<K> {
        anchor = anchor.substring(commonPrefixLength)
        hasParameter = false

        const [commonPrefixLength2, childNode2] =
            childNode.findSimilarChild(anchor, hasParameter)

        return childNode.merge(
            childNode2,
            anchor,
            hasParameter,
            routeKey,
            routeParameterNames,
            commonPrefixLength2,
        )
    }
    private mergeAddToNew(
        childNode: RouteNode<K>,
        anchor: string,
        hasParameter: boolean,
        routeKey: K | null,
        routeParameterNames: string[],
        commonPrefixLength: number,
    ): RouteNode<K> {
        const newNode = new RouteNode<K>(
            anchor,
            hasParameter,
            routeKey,
            routeParameterNames,
        )
        this.addChild(newNode)

        this.removeChild(childNode)

        childNode.anchor = childNode.anchor.substring(commonPrefixLength)
        childNode.hasParameter = false

        newNode.addChild(childNode)

        this.children.sort((a, b) => a.compare(b))
        newNode.children.sort((a, b) => a.compare(b))

        return newNode
    }
    private findSimilarChild(
        anchor: string,
        hasParameter: boolean,
    ) {
        for (const childNode of this.children) {
            if (childNode.hasParameter !== hasParameter) {
                continue
            }

            const commonPrefixLength = findCommonPrefixLength(anchor, childNode.anchor)
            if (commonPrefixLength === 0) {
                continue
            }

            return [commonPrefixLength, childNode] as const
        }

        return [0, null] as const
    }

    compare(other: RouteNode<K>) {
        if (this.anchor.length < other.anchor.length) return 1
        if (this.anchor.length > other.anchor.length) return -1

        if (!this.hasParameter && other.hasParameter) return -1
        if (this.hasParameter && !other.hasParameter) return 1

        if (this.anchor < other.anchor) return -1
        if (this.anchor > other.anchor) return 1

        return 0
    }

}

/* -------------------------------------------------------------------------- */
/*                                  Router 入口                                 */
/* -------------------------------------------------------------------------- */
class Router<K extends string | number> {

    constructor(options: RouterOptions = {}) {
        this.options = {
            ...defaultRouterOptions,
            ...options,
        }
    }

    protected options: RouterOptions & typeof defaultRouterOptions

    private rootNode = new RouteNode<K>()
    private leafNodes = new Map<K, RouteNode<K>>()
    private callbacks = new Map<K, Function>()

    // 注册路由
    public add(
        routeKey: K,
        routeTemplate: string,
        callback?: Function,
    ) {
        const leafNode = this.rootNode.insert(
            routeKey,
            routeTemplate,
            this.options.parameterPlaceholderRE,
        )
        this.leafNodes.set(routeKey, leafNode)
        if (callback) {
            this.callbacks.set(routeKey, callback)
        }
        return this
    }

    // 解析 path，返回 [路由名字，参数值，回调函数]
    public parse(
        path: string,
    ): [K | null, Record<string, string>, Function | undefined] {
        const parameters: Record<string, string> = {}

        const [routeKey, parameterNames, parameterValues] = this.rootNode.parse(
            path,
            // this.options.maximumParameterValueLength,
        )
        let callback
        if (routeKey) {
            callback = this.callbacks.get(routeKey)
        }

        for (let index = 0; index < parameterNames.length; index++) {
            const parameterName = parameterNames[Number(index)]
            const parameterValue = parameterValues[Number(index)]
            parameters[String(parameterName)] = this.options.parameterValueDecoder(parameterValue)
        }

        return [
            routeKey,
            parameters,
            callback,
        ]
    }

    // 根据名字和参数返回完整 path
    public stringify(
        routeKey: K,
        routeParameters: Record<string, string> = {},
    ): string | null {
        const node = this.leafNodes.get(routeKey)
        if (!node) return null

        const parameterValues = new Array<string>()
        for (const parameterName of node.routeParameterNames) {
            const parameterValue = routeParameters[String(parameterName)]
            parameterValues.push(this.options.parameterValueEncoder(parameterValue))
        }

        return node.stringify(parameterValues)
    }
}


const example = () => {
    // import {Router} from "./router"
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
    })

    router.add("userRepoList", "/{username}/repos", (parameter: Record<string, string>) => {
        let u = parameter['username']
        console.log('username', u)
    })

    router.add("repoBlob", "/{username}/{repo}/blob/{path}", (parameter: Record<string, string>) => {
        console.log('blob path', parameter['path'])
    })
}

export {
    RouterOptions,
    Router,
}
