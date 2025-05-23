// 引入路径模块
const path = require("path");
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    entry: "./src/index.tsx",
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: "bundle.js",
        clean: true,
        assetModuleFilename: 'images/[name][ext][query]'
    },
    resolve: {
        extensions: ['.tsx', '.ts', '.js']
    },
    module: {
        rules: [
            {
                test: /\.(ts|tsx)$/,
                use: "ts-loader",
            },
            {
                test: /\.css$/i,
                use: ["style-loader", "css-loader"],
            },
            {
                test: /\.(png|jpe?g|gif|svg|eot|ttf|woff|woff2)$/i,
                type: "asset/resource",
            },
        ]
    },
    // https://www.webpackjs.com/guides/development/
    mode: "development",
    devServer: {
        static: [
            // resource
            {directory: path.join(__dirname, 'dist')},
            // api mock
            {directory: path.join(__dirname, 'public')},
        ],
        compress: true,
        port: 9000
    },
    plugins: [
        new HtmlWebpackPlugin({
            title: 'Development',
            template: "index.html",
        }),
    ],
}
