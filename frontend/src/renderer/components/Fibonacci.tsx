import React, { useEffect, useState } from "react";
// import { ipcRenderer } from "electron/renderer";

function Fibonacci({
    workerRef,
    mode,
}: {
    workerRef?: React.RefObject<Worker>;
    mode: "worker" | "api";
}) {
    const [result, setResult] = useState(null);
    const [num, setNum] = useState<number | null>(null);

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
        if (!(num > 0)) return;

        if (mode === "worker") {
            workerRef.current.postMessage({ type: "fib", payload: num });
        } else {
            fetch("http://localhost:7000/fibonacci", {
                method: "POST",
                body: JSON.stringify({ number: num }),
                headers: {
                    "Content-Type": "application/json",
                },
            })
                .then((res) => res.json())
                .then((data) => {
                    setResult(data.data);
                })
                .catch((err) => {
                    console.error(err);
                });
        }
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
                <p>
                    {mode === "worker"
                        ? "WASM based worker"
                        : "API based server"}
                </p>
                <input
                    type="number"
                    value={num}
                    onChange={(e) => {
                        if (e.target.value === "") {
                            setNum(null);
                        } else {
                            setNum(Number(e.target.value));
                        }
                    }}
                />
                <button onClick={handleFib}>Calculate</button>
                <p>Result: {result}</p>
            </div>
        </div>
    );
}

export default Fibonacci;
