import { Outlet, ScrollRestoration } from "react-router";

import { PaletteProvider } from "@/components/command-palette";
import { Dock } from "@/components/dock";
import { HatchDefs } from "@/components/hatch-defs";
import { Footer, Header } from "@/components/site-chrome";
import { WindowProvider } from "@/components/windows";
import { RevealObserver } from "@/lib/motion";

export default function Layout() {
  return (
    <PaletteProvider>
      <WindowProvider>
        <HatchDefs />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-film"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          <Outlet />
        </main>
        <Footer />
        <ScrollRestoration />
        <RevealObserver />
        <Dock />
      </WindowProvider>
    </PaletteProvider>
  );
}
