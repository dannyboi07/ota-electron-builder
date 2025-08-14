const {
    chDirToRootOfRepoAndThenSomeMore,
    pathToRootOfRepo,
} = require("../../common");
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function build() {
    let wasSuccessful = false;
    chDirToRootOfRepoAndThenSomeMore("backend", "crates", "wasm", "basic");
    console.log("build(): PWD", process.cwd(), pathToRootOfRepo);

    // const result = spawnSync("cargo", ["build", "--release"], {
    //     stdio: "inherit",
    // });
    // if (result.error || result.stderr) {
    //   console.error("Error running 'cargo ")
    // }
    const result = spawnSync("wasm-pack", ["build", "--target", "web"], {
        stdio: "inherit",
    });
    if (result.error || result.stderr) {
        console.error(
            "Error running 'wasm-pack build --target web': ",
            result.error || result.stderr,
        );
    } else wasSuccessful = true;

    chDirToRootOfRepoAndThenSomeMore("frontend");
    return wasSuccessful;
}

function copy() {
    let wasSuccessful = false;

    try {
        fs.cpSync(
            path.join(
                pathToRootOfRepo,
                "backend",
                "crates",
                "wasm",
                "basic",
                "pkg",
            ),
            path.join(pathToRootOfRepo, "frontend", "src", "wasm", "basic"),
            {
                recursive: true,
            },
        );
        wasSuccessful = true;
        console.log("Copied the backend!");
    } catch (error) {
        console.error(
            "Error copying the backend binary to the frontend's src/wasm/basic directory",
            error,
        );
    }

    return wasSuccessful;
}

function buildAndCopy() {
    if (!build()) return;
    copy();
}

buildAndCopy();
