const path = require("path");

/**
 * @module webpack.main.config
 * @type {import('webpack').Configuration}
 */
module.exports = {
    mode: process.env.NODE_ENV === "production" ? "production" : "development",
    target: "electron-main",
    entry: "./src/main/index.js",
    output: {
        filename: "index.js",
        path: path.resolve(__dirname, "dist/main"),
    },
    resolve: {
        extensions: [".js"],
    },
    module: {
        rules: [
            {
                test: /\.js$/,
                use: "babel-loader",
                exclude: /node_modules/,
            },
        ],
    },
    node: {
        __dirname: false,
        __filename: false,
    },
};
