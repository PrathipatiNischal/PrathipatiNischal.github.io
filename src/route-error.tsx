import { useRouteError } from "react-router";

// After a deploy, a browser still holding the previous version asks for script files that no longer exist.
// Reload once, bypassing the cached page, so the visitor gets the current version instead of an error.
const RELOAD_KEY = "stale-build-reload";

function isStaleBuild(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return /dynamically imported module|module script failed|Importing a module script|error loading dynamically|Unable to preload/i.test(message);
}

export default function RouteError() {
  const error = useRouteError();
  const stale = isStaleBuild(error);

  if (stale) {
    let last = 0;
    try {
      last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    } catch {
      /* storage unavailable */
    }
    if (Date.now() - last > 30_000) {
      try {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
      } catch {
        /* storage unavailable */
      }
      const url = new URL(window.location.href);
      url.searchParams.set("v", String(Date.now()));
      window.location.replace(url.toString());
      return null;
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-2xl font-semibold">{stale ? "The site has just been updated" : "Something went wrong"}</h1>
      <p className="mt-4">
        {stale ? "Your browser still has the previous version. Reload the page to see the current one." : "This page could not be shown."}
      </p>
      <p className="mt-6">
        <a className="underline" href={window.location.pathname}>
          Reload the page
        </a>
      </p>
    </main>
  );
}
