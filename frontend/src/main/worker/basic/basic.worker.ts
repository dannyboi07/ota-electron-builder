import { parentPort } from "worker_threads";

let isReady = false;

parentPort.on("message", (message: { type: "start" | "fib"; payload: any }) => {
    switch (message?.type) {
        case "start":
            if (isReady) {
                parentPort.postMessage({ type: "start", status: 200 });
            }
            break;

        case "fib":
            if (!isReady) {
                parentPort.postMessage({ type: "fib", status: 503 });
                return;
            }

            const result = fibonacci(message?.payload);
            parentPort.postMessage({
                type: "fib",
                status: 200,
                data: result,
            });
            break;

        default:
            parentPort.postMessage({ type: message?.type, status: 404 });
            break;
    }
});

function fibonacci(num: number): number {
    if (num <= 1) return num;

    return fibonacci(num - 2) + fibonacci(num - 1);
}
