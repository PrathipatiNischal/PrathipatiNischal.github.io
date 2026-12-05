import { useEffect } from "react";
import site from "@/data/generated/site.json";

const DEFAULT_DESC = site.description;

export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${site.name}` : `${site.name}, mechanical engineer`;
    const d = description ?? DEFAULT_DESC;
    document.querySelector('meta[name="description"]')?.setAttribute("content", d);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", d);
  }, [title, description]);
}
