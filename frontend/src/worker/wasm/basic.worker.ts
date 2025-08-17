import * as wasm from "../../wasm/basic/basic";

let isReady = false;

self.addEventListener("message", (event) => {
    switch (event?.data?.type) {
        case "start":
            if (isReady) self.postMessage({ type: "start", status: 200 });
            wasm.default().then(() => {
                isReady = true;
                wasm.greet();
            });
            break;

        case "fib":
            if (!isReady) self.postMessage({ type: "fib", status: 503 });

            const result = wasm.sucky_sucky_fibonacci(event?.data?.payload);
            self.postMessage({
                type: "fib",
                status: 200,
                data: result,
            });
            break;

        default:
            self.postMessage({ type: event?.data?.type, status: 404 });
            break;
    }
});
