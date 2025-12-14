# front-template

![pic](src/assets/front-template.gif '')

## bare bones 框架介绍

一个简单的前端组件框架, 设计上想使用组件, 但不想用(不会) v-dom

是一个特定端的实现, 依赖 dom-api

- 组件管理
    - 组件生命周期仅有 `mount` `unmount` 两种过程(单页面应用必然涉及组件挂载与卸载)
    - 组件通信通过指定组件, 调用组件的方法实现
- 组件的方法与状态
    - 组件不存储状态, 所有的操作都直接使用 dom-api
    - 组件提供方法注册到 emitter 
- 渲染
    - 没有 virtual-dom, 所有操作直接更新 dom

## 运行命令

直接打包到 dist `npm run bundle`

仅监听修改更新文件 `npm run watch`
 
启动开发server `npm run start`

## 目录说明

dist 为导出目录

api 为服务 mock 目录

src 为代码开发目录


## 其他

现在 html 标签也支持生命周期了

Web Components

https://www.zhihu.com/question/502963828/answer/2351225125