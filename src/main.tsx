import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "./styles/index.css";
import App from "./App.tsx";

// Old links used hash routing (…/#/work/slug). Move them to the clean URL before the router starts.
if (window.location.hash.startsWith("#/")) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  window.history.replaceState(null, "", base + window.location.hash.slice(1));
}

// Drop the cache-busting parameter added after a stale-build reload (see route-error.tsx).
{
  const url = new URL(window.location.href);
  if (url.searchParams.has("v")) {
    url.searchParams.delete("v");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
