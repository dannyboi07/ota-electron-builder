import App from "@renderer/App";
import { createRoot } from "react-dom/client";

function render() {
    const root = createRoot(document.getElementById("app"));

    root.render(<App />);
}

render();
