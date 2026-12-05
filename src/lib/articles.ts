// Case-study bodies, bundled as raw Markdown and loaded on demand.
const files = import.meta.glob("../articles/*.md", { query: "?raw", import: "default" }) as Record<
  string,
  () => Promise<string>
>;

export async function loadArticle(slug: string): Promise<string | null> {
  const loader = files[`../articles/${slug}.md`];
  return loader ? loader() : null;
}

export function headingsOf(md: string): { id: string; text: string }[] {
  return [...md.matchAll(/^##\s+(.+)$/gm)].map((m) => ({ id: slugify(m[1]), text: m[1].trim() }));
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}
