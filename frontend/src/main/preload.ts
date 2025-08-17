import { contextBridge, ipcRenderer } from "electron";
import BasicWorker from "./worker/basic/basic.layer.worker";

contextBridge.exposeInMainWorld("fibonacci", (num: number) => {
    BasicWorker.fibonacci(num, (result: number) => {
        ipcRenderer.sendSync("fibonacci", result);
    });
});
