import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App-minimal";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
