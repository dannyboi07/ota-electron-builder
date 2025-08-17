const path = require("path");

function build(configFile) {
    const args = process.argv; // if command `electron-webpack` - remove first 2 args, if `electron-webpack compile` (or any other subcommand name) - 3

    const sliceIndex = args.length > 2 && !args[2].startsWith("-") ? 3 : 2;
    const extraWebpackArgs =
        sliceIndex < args.length ? args.slice(sliceIndex) : []; // remove extra args

    args.length = 2;

    if (!extraWebpackArgs.some((it) => it.includes("--env.production"))) {
        args.push("--env.production");
    }

    args.push("--progress");
    args.push(...extraWebpackArgs);
    args.push(
        "--config",
        path.join(__dirname, `webpack.${configFile}.config.js`),
    );
    // args.push(
    //     "--config",
    //     path.join(__dirname, "..", `webpack.${configFile}.config.js`),
    // );

    require("yargs")(args.slice(2));

    require(require.resolve("webpack-cli"));
}

build("renderer");
