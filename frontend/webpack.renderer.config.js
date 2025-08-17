const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

/**
 * @module webpack.renderer.config
 * @type {import('webpack').Configuration}
 */
module.exports = {
    mode: process.env === "development" ? "development" : "production",
    target: "web",
    entry: "./src/renderer/index.tsx",
    output: {
        filename: "index.js",
        path: path.resolve(__dirname, "dist/renderer"),
    },
    resolve: {
        extensions: [".tsx", ".ts", ".js"],
        alias: {
            "@renderer": path.resolve(__dirname, "src/renderer"),
        },
    },
    devServer: {
        static: {
            directory: path.resolve(path.join(__dirname, "dist/renderer")),
        },
        hot: true,
        port: 8080,
        liveReload: true,
    },
    module: {
        rules: [
            {
                test: /\.css$/,
                use: ["style-loader", "css-loader"],
                exclude: /node_modules/,
            },
            {
                test: /\.(ts|tsx)?$/,
                use: "ts-loader",
                exclude: /node_modules/,
            },
            // {
            //     test: /\.css$/,
            //     use: ["style-loader", "css-loader"],
            // },
        ],
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: "src/renderer/index.html",
        }),
    ],
};
