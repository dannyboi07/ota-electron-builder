import React from "react";
import Root from "@renderer/pages/Root";
import "@renderer/index.css";

function App() {
    return (
        <main
            style={{
                width: "100vw",
                height: "100vh",
            }}
        >
            <Root />
        </main>
    );
}

export default App;
