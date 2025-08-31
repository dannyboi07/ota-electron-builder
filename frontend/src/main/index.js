"use strict";

import { app, BrowserWindow, Notification } from "electron";
import * as path from "path";
import { format as formatUrl } from "url";
import log from "electron-log";
// import { autoUpdater } from "electron-updater";
// import { autoUpdater } from "./packages/updater/out";
import { AutoUpdater } from "./packages/updater/out";
import Backend from "./Backend";

const mainLogger = log.scope("main");

console.log = mainLogger.log;
console.error = mainLogger.error;
console.warn = mainLogger.warn;
console.info = mainLogger.info;
console.debug = mainLogger.debug

const autoUpdater = new AutoUpdater({
    canRunSilently: () => true,
    getApp: () => app,
    logger: console,
    version: app.getVersion(),
    onDownloadUpdateCallback: ({ downloadedSize, downloadSize }) => {
        console.log(
            "onDownloadUpdateCallback() Fired: downloadedSize",
            downloadedSize,
            "downloadSize: ",
            downloadSize,
        );
    },
});

autoUpdater.logger = mainLogger;
autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;

let currentNotification = null;
// autoUpdater.on("checking-for-update", () => {
//     console.log("Checking for updates..., currently on ", app.getVersion());

//     if (process.env.NODE_ENV === "development") {
//         if (currentNotification) currentNotification.close();

//         new Notification({
//             title: "Checking for update...",
//         }).show();
//     }
// });

// autoUpdater.on("update-available", (info) => {
//     console.log(
//         "Update available, currently on:",
//         app.getVersion(),
//         "info:",
//         info,
//     );

//     if (currentNotification) currentNotification.close();
//     new Notification({
//         title: "Update Available!",
//         body: "Downloading update in background...",
//     }).show();
// });

// autoUpdater.on("update-not-available", (info) => {
//     console.log(
//         "Update not available, currently on:",
//         app.getVersion(),
//         "info:",
//         info,
//     );

//     if (currentNotification) currentNotification.close();
//     new Notification({
//         title: "No updates unavaiable :(",
//     }).show();
// });

// autoUpdater.on("error", (err) => {
//     console.error(
//         "Error in auto-updater, currently on",
//         app.getVersion(),
//         "err:",
//         err,
//     );

//     if (currentNotification) currentNotification.close();
//     new Notification({
//         title: "Update Error",
//         body: "Failed to check for updates",
//     }).show();
// });

// let lastUpdateTime = 0;
// let processNotif = null;
// autoUpdater.on("download-progress", (progressObj) => {
//     if (currentNotification) currentNotification.close();

//     const totalMB = (progressObj.total / 1024 / 1024).toFixed(1);
//     const transferredMB = (progressObj.transferred / 1024 / 1024).toFixed(1);
//     const speedKB = Math.round(progressObj.bytesPerSecond / 1024);
//     const percent = Math.round(progressObj.percent);

//     let log_message = `📥 Download Progress: ${percent}% | `;
//     log_message += `${transferredMB}MB / ${totalMB}MB | `;
//     log_message += `Speed: ${speedKB} KB/s | `;
//     log_message += `Bytes: ${progressObj.transferred}/${progressObj.total}`;

//     if (progressObj.total < 50 * 1024 * 1024) {
//         log_message += " 🔄 [DELTA UPDATE]";
//     } else {
//         log_message += " 📦 [FULL UPDATE]";
//     }

//     console.log(log_message);

//     const now = Date.now();
//     if (now - lastUpdateTime < 2000) return;
//     lastUpdateTime = now;

//     if (processNotif) {
//         processNotif.close();
//     }
//     processNotif = new Notification({
//         title: "Downloading Update...",
//         body: `${percent}% • ${transferredMB}/${totalMB}MB • ${speedKB} KB/s`,
//         silent: true,
//         timeoutType: "never",
//     });
//     processNotif.show();
// });

// autoUpdater.on("update-downloaded", (info) => {
//     console.log("Update downloaded, currently on:", app.getVersion(), info);

//     if (currentNotification) currentNotification.close();
//     if (processNotif) {
//         processNotif.close();
//         processNotif = null;
//     }

//     if (Notification.isSupported()) {
//         new Notification({
//             title: "Update Ready",
//             body: "Update will be installed when you close the app",
//             silent: false,
//         }).show();
//     }
// });

const isDevelopment = process.env.NODE_ENV !== "production";
let mainWindow;
/**
 * @type {Backend}
 */
let backend;

function createMainWindow() {
    const window = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(process.cwd(), "src", "main", "preload.js"),
        },
    });

    if (isDevelopment) {
        window.webContents.openDevTools();
    }

    if (isDevelopment) {
        console.log(
            "debug WEBPACK_WDS_PORT",
            process.env.ELECTRON_WEBPACK_WDS_PORT,
        );
        // In development, load from webpack dev server or built files
        // const indexPath = path.join(process.cwd(), "dist", "index.html");
        window
            .loadURL(
                `http://localhost:${process.env.ELECTRON_WEBPACK_WDS_PORT}`,
            )
            .catch((err) => {
                console.error(
                    "Failed to load index.html from:",
                    indexPath,
                    err,
                );

                // Show error page with path information
                const errorHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Load Error</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .error { color: #d32f2f; }
                    .info { background: #f5f5f5; padding: 10px; margin: 10px 0; }
                </style>
            </head>
            <body>
                <h1 class="error">Application Load Error</h1>
                <p>Could not load the main application file.</p>

                <div class="info">
                    <h3>Path Information:</h3>
                    <p><strong>Attempted to load:</strong> ${indexPath}</p>
                    <p><strong>App Path:</strong> ${app.getAppPath()}</p>
                    <p><strong>Environment:</strong> Development</p>
                </div>

                <p>Please run webpack build first: npm run build</p>
            </body>
            </html>
        `;
                window.loadURL(
                    `data:text/html;charset=utf-8,${encodeURIComponent(
                        errorHtml,
                    )}`,
                );
            });
    } else {
        window
            .loadURL(
                formatUrl({
                    pathname: path.join(__dirname, "index.html"),
                    protocol: "file",
                    slashes: true,
                }),
            )
            .catch((err) => {
                console.error(
                    "Failed to load index.html from:",
                    indexPath,
                    err,
                );

                const errorHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Load Error</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .error { color: #d32f2f; }
                    .info { background: #f5f5f5; padding: 10px; margin: 10px 0; }
                </style>
            </head>
            <body>
                <h1 class="error">Application Load Error</h1>
                <p>Could not load the main application file.</p>

                <div class="info">
                    <h3>Path Information:</h3>
                    <p><strong>Attempted to load:</strong> ${indexPath}</p>
                    <p><strong>App Path:</strong> ${app.getAppPath()}</p>
                    <p><strong>Resources Path:</strong> ${
                        process.resourcesPath
                    }</p>
                    <p><strong>Environment:</strong> Production</p>
                </div>

                <p>Please check that the renderer files are built and in the correct location.</p>
            </body>
            </html>
        `;
                window.loadURL(
                    `data:text/html;charset=utf-8,${encodeURIComponent(
                        errorHtml,
                    )}`,
                );
            });
    }

    window.on("closed", () => {
        mainWindow = null;
    });

    window.webContents.on("devtools-opened", () => {
        window.focus();
        setImmediate(() => {
            window.focus();
        });
    });

    return window;
}

app.on("window-all-closed", () => {
    app.quit();
});

app.on("activate", () => {
    if (mainWindow === null) {
        mainWindow = createMainWindow();
    }
});

app.on("ready", () => {
    backend = new Backend(mainLogger);
    backend.start();

    mainWindow = createMainWindow();

    setTimeout(() => {
        // autoUpdater.checkForUpdatesAndNotify();
        log.info("setTimeout: Checking for update");
        autoUpdater.checkForUpdates();
    }, 3000);

    setInterval(() => {
        // autoUpdater.checkForUpdatesAndNotify();
        log.info("setInternal: Checking for update");
        autoUpdater.checkForUpdates();
    }, 10 * 60 * 1000);
});

app.on("will-quit", () => {
    backend.stop();
});

app.on("before-quit", () => {
    if (currentNotification) currentNotification.close();
    // if (processNotif) {
    //     processNotif.close();
    // }
});
