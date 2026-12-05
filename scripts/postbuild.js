// After `vite build`: give every route its own index.html (with its own title and
// description) so deep links load with a 200 status and share properly, add a 404
// fallback for unknown paths, and write sitemap.xml and robots.txt.
import fs from "node:fs";
import path from "node:path";

const dist = path.join(process.cwd(), "dist");
const site = JSON.parse(fs.readFileSync("src/data/generated/site.json", "utf8"));
const casesSrc = fs.readFileSync("src/data/cases.ts", "utf8");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const cases = [...casesSrc.matchAll(/slug: "([^"]+)",\s*\n\s*title: "([^"]+)",[\s\S]*?summary:\s*\n?\s*"([^"]+)"/g)].map((m) => ({
  slug: m[1],
  title: m[2],
  summary: m[3],
}));

const routes = [
  { p: "", title: `${site.name}, mechanical engineer`, desc: site.description },
  { p: "work", title: `Work | ${site.name}`, desc: "Case studies in CFD, FEA, design for manufacture, vehicle dynamics and EV motors, each result labelled with how it is known." },
  { p: "experience", title: `Experience | ${site.name}`, desc: "Industrial roles at JCB, Caterpillar and Pitti Engineering, independent projects, a student team, and degrees from Leeds and VIT." },
  { p: "research", title: `Research | ${site.name}`, desc: "Research interests in high-fidelity CFD, verification and validation, and data-driven surrogate models, with the work behind them." },
  { p: "about", title: `About | ${site.name}`, desc: "Background, skills, languages, certifications and CV downloads." },
  ...cases.map((c) => ({ p: `work/${c.slug}`, title: `${c.title} | ${site.name}`, desc: c.summary })),
];

const shell = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const page = (r) =>
  shell
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(r.desc)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(r.title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(r.desc)}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${site.siteUrl}${r.p ? r.p + "/" : ""}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${site.siteUrl}${r.p ? r.p + "/" : ""}"`);

for (const r of routes) {
  if (!r.p) {
    fs.writeFileSync(path.join(dist, "index.html"), page(r));
    continue;
  }
  const dir = path.join(dist, r.p);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(r));
}
fs.writeFileSync(path.join(dist, "404.html"), page({ p: "", title: `Page not found | ${site.name}`, desc: site.description }));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${site.siteUrl}${r.p ? r.p + "/" : ""}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site.siteUrl}sitemap.xml\n`);
console.log(`postbuild: wrote ${routes.length} route pages, 404.html, sitemap.xml, robots.txt (${cases.length} case studies)`);
