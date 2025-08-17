import { Worker } from "worker_threads";

class BasicWorker {
    public static worker: Worker;

    public static initialize() {
        BasicWorker.worker = new Worker(
            new URL("./basic.worker.ts", import.meta.url),
        );
        BasicWorker.worker.postMessage({ type: "start" });
    }

    public static fibonacci(n: number, handler: (result: number) => void) {
        const messageHandler = (message: any) => {
            if (message?.type === "fib") {
                handler(message?.data);
                BasicWorker.worker.off("message", messageHandler);
            }
        };

        BasicWorker.worker.on("message", messageHandler);
        BasicWorker.worker.postMessage({ type: "fib", payload: n });
    }
}

export default BasicWorker;
