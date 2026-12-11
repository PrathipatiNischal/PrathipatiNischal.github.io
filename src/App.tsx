import { createBrowserRouter, RouterProvider } from "react-router";

import Layout from "@/layout";
import RouteError from "@/route-error";
import { ThemeProvider } from "@/lib/theme";

const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default });

const router = createBrowserRouter(
  [
    {
      path: "/",
      Component: Layout,
      ErrorBoundary: RouteError,
      children: [
        { index: true, lazy: page(() => import("@/pages/home")) },
        { path: "work", lazy: page(() => import("@/pages/work")) },
        { path: "work/:slug", lazy: page(() => import("@/pages/case")) },
        { path: "experience", lazy: page(() => import("@/pages/experience")) },
        { path: "research", lazy: page(() => import("@/pages/research")) },
        { path: "about", lazy: page(() => import("@/pages/about")) },
        { path: "*", lazy: page(() => import("@/pages/not-found")) },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" },
);

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
