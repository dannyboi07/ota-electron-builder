import { type UserConfig } from "electron-vite";
import path from "path";

const config: UserConfig = {
    main: {
        // root: "/src/main/index.ts",
        resolve: {
            alias: {
                "src/common": path.resolve(__dirname, "src/common"),
            },
        },
        build: {
            outDir: "dist/main",
            rollupOptions: {
                input: {
                    main: path.resolve(
                        path.join(__dirname, "src/main/index.ts"),
                    ),
                },
                output: {
                    entryFileNames: "main.js",
                },
            },
            minify: "esbuild",
        },
    },
    preload: {
        // root: "/src/main/preload.ts",
        // root: ".",
        resolve: {
            alias: {
                "src/common": path.resolve(__dirname, "src/common"),
            },
        },
        build: {
            // outDir: "dist/main",
            rollupOptions: {
                input: {
                    index: path.resolve(
                        path.join(__dirname, "src/main/preload/index.ts"),
                    ),
                },
                output: {
                    // file: path.resolve(__dirname),
                    dir: path.resolve(
                        path.join(__dirname, "dist/main/preload"),
                    ),
                    entryFileNames: "index.js",
                    // file: path.resolve(
                    //     path.join(__dirname, "dist/main/preload.js"),
                    // ),
                    // dir: path.resolve(path.join(__dirname, "dist/main")),
                    // entryFileNames: "preload.js",
                    // entryFileNames: path.resolve(
                    //     __dirname,
                    //     "dist/main/preload",
                    // ),
                    // entryFileNames: "dist/main/preload",
                },
            },
            minify: "esbuild",
        },
    },
    renderer: {
        root: ".",
        resolve: {
            alias: {
                "src/common": path.resolve(__dirname, "src/common"),
            },
        },
        build: {
            rollupOptions: {
                input: {
                    index: path.resolve(path.join(__dirname, "index.html")),
                },
            },
            minify: "esbuild",
        },
    },
};

export default config;
