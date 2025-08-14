import * as wasm from "../../wasm/basic/basic";

let isReady = false;

self.addEventListener("message", (event) => {
    // console.log("Worker received a message 1", event);
    switch (event?.data?.type) {
        case "start":
            if (isReady)
                self.postMessage({ type: "start", data: { code: 200 } }); // 200 for isAlreadyReady, just using HTTP codes
            wasm.default().then(() => {
                isReady = true;
                wasm.greet();
            });
            break;
        default:
            self.postMessage({ type: event?.data?.type, data: { code: 404 } });
            break;
    }
});

// self.onmessage((event) => {
//     console.log("Worker received an event", event);
//     // switch (event?.data?.type) {
//     //     case "start":
//     //         if (isReady)
//     //             self.postMessage({ type: "start", data: { code: 200 } }); // 200 for isAlreadyReady, just using HTTP codes
//     //         init().then(() => {
//     //             isReady = true;
//     //             greet();
//     //         });
//     //         break;

//     //     default:
//     //         self.postMessage({ type: event?.data?.type, data: { code: 404 } });
//     //         break;
//     // }
// });
