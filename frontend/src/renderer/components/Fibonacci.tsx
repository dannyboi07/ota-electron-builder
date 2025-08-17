import React, { useEffect, useState } from "react";
import { ipcRenderer } from "electron/renderer";

function Fibonacci({
    workerRef,
    mode,
}: {
    workerRef: React.RefObject<Worker>;
    mode: "worker" | "ipc";
}) {
    const [result, setResult] = useState(null);
    const [num, setNum] = useState(0);

    useEffect(() => {
        function handleMessage(event: MessageEvent) {
            if (event.data.type === "fib") {
                setResult(event.data.data);
            }
        }

        if (mode === "worker") {
            workerRef.current.addEventListener("message", handleMessage);
        }

        return () => {
            if (mode === "worker") {
                workerRef.current.removeEventListener("message", handleMessage);
            }
        };
    }, [mode]);

    function handleFib() {
        if (mode === "worker") {
            workerRef.current.postMessage({ type: "fib", payload: num });
        } else {
            ipcRenderer.sendSync("fibonacci", num);
        }
    }

    return (
        <div>
            <input
                type="number"
                value={num}
                onChange={(e) => setNum(Number(e.target.value))}
            />
            <button onClick={handleFib}>Calculate</button>
            <p>Result: {result}</p>
        </div>
    );
}

export default Fibonacci;
