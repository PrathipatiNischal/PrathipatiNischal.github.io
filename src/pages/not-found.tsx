import { Link } from "react-router";

import { usePageMeta } from "@/lib/meta";

export default function NotFound() {
  usePageMeta("Page not found");
  return (
    <div className="wrap grid min-h-[60vh] content-center py-20">
      <p className="t-figure text-[5rem] text-redline">404</p>
      <h1 className="t-title mt-4 max-w-[18ch]">This page is not on the drawing.</h1>
      <p className="t-lead mt-4">The link may be old or mistyped. The case studies are all on the work page.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/work" viewTransition className="btn btn-ink">
          Go to the work page
        </Link>
        <Link to="/" viewTransition className="btn btn-line">
          Go home
        </Link>
      </div>
    </div>
  );
}
