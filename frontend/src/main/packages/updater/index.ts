import type UpdaterAdapter from "./external_updater";
import ElectronUpdater from "./external_updater/adapter/electron-updater";
import SignalUpdater from "./external_updater/adapter/signal/index";

// class AutoUpdaterManager {
//     private static instance: UpdaterAdapter | undefined;

//     static getInstance(): UpdaterAdapter {
//         if (!this.instance) {
//             this.instance = this.createUpdater();
//         }
//         return this.instance;
//     }

//     private static createUpdater(): UpdaterAdapter {
//         switch (process.platform) {
//             case "win32":
//                 return new (require("./external_updater/adapter/electron-updater"))();
//             case "darwin":
//                 return new (require("./external_updater/adapter/signal/index"))();
//             default:

//                 return null
//                 // throw new Error(`Unsupported platform: ${process.platform}`);
//         }
//     }
// }

// export const autoUpdater = AutoUpdaterManager.getInstance();

// export const AutoUpdater: UpdaterAdapter =
//     (process.platform === "win32" &&
//         require("./external_updater/adapter/electron-updater")) ||
//     ((process.platform === "darwin" &&
//         require("./external_updater/adapter/signal/index")) as UpdaterAdapter);

export const AutoUpdater: UpdaterAdapter = ((process.platform === "win32" &&
    ElectronUpdater) ||
    (process.platform === "darwin" &&
        SignalUpdater)) as unknown as UpdaterAdapter;
