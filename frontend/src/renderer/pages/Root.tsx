import Fibonacci from "@renderer/components/Fibonacci";
import React, { useEffect, useRef, useState } from "react";

function Root() {
    const [response, setResponse] = useState(null);
    const workerRef = useRef(
        new Worker(
            new URL("../../worker/wasm/basic.worker.ts", import.meta.url),
        ),
    );

    useEffect(() => {
        fetch("http://localhost:7000")
            .then((res) => res.json())
            .then((response) => {
                setResponse(
                    `Status: ${response?.status}, Data: ${response?.data}`,
                );
            })
            .catch((err) => {
                console.error("Failed to fetch: ", err);
                setResponse(`Error: ${err}`);
            });

        workerRef.current.postMessage({ type: "start" });
    }, []);

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            {(response === null && <>Loading...</>) || <>{response}</>}
            <Fibonacci mode="worker" workerRef={workerRef} />
            <Fibonacci mode="api" />
        </div>
    );
}

export default Root;
