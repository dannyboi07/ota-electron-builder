const path = require("path");

/**
 * @module webpack.main.config
 * @type {import('webpack').Configuration}
 */
module.exports = {
    mode: process.env.NODE_ENV === "production" ? "production" : "development",
    target: "electron-main",
    entry: {
        main: "./src/main/index.ts",
        preload: "./src/main/preload.ts",
    },
    output: {
        filename: "[name].js",
        path: path.resolve(__dirname, "dist/main"),
    },
    resolve: {
        extensions: [".js", ".ts"],
    },
    module: {
        rules: [
            {
                test: /\.ts?$/,
                use: "ts-loader",
                exclude: /node_modules/,
            },
        ],
    },
    node: {
        __dirname: false,
        __filename: false,
    },
};
