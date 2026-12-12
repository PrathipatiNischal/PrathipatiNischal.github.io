# Portfolio of Nischal Prathipati: source

Source for the portfolio of Nischal Prathipati, mechanical engineer (CFD, non-linear FEA and design for manufacture).

## How it works

- This `source` branch holds the code and content. GitHub Actions builds it on every push.
- The built site goes to the `main` branch, which GitHub Pages serves. Each build also goes to `preview`, and the log to `ci-log`.
- The base path is worked out from the repository name. A repository named exactly `<user>.github.io` is served from `/`; any other name is served from `/<repository>/`.

## Editing content

| What | Where |
| --- | --- |
| Profile, status, results, roles, skills, education, research | `src/data/content.ts` |
| Case-study list: titles, summaries, headline figures, disciplines | `src/data/cases.ts` |
| Case-study text | `src/articles/<slug>.md` |
| Engineering illustrations | `src/data/illustrations.ts` |
| CVs | `public/cv/` |
| Colours, type and the schematic line styles | `src/styles/index.css` |

Every figure must trace to a claim in the master CV fact file and keep its qualifier: tested, reported, simulated, calculated, estimated or approximately. Each result also carries an evidence type, shown on the site as a drawing-style marker.

The MSc case study shows two versions: the 2026 Python rebuild (current figures, traced to the rebuilt dissertation, which is kept offline) and the original 2023 study, kept unchanged on the same page. The site source as it stood before the rebuild is preserved on the `msc-2023-original` branch.

## Running it locally

```bash
npm install
npm run dev      # development server
npm run build    # type-check, build, then write per-route pages, 404.html, sitemap.xml and robots.txt
```

## Design

- Two themes: drafting film (light) and blueprint (dark), following the visitor's system setting until they choose.
- One typeface, Archivo, used across its width axis.
- The home page hero is a live potential-flow field computed in the browser; the cylinder can be dragged or moved with the arrow keys. With reduced motion it draws static streamlines.
- Clean URLs with a page per route, a search palette (Ctrl K or ⌘K, or `/`), filterable work with shareable URLs, and a quick view for each case study.

## Credits

Started from [Showlit](https://github.com/pm25/showlit) by pm25, used under the MIT licence (see `LICENSE-SHOWLIT.txt`). Typeface: Archivo (SIL Open Font Licence) via Fontsource.

The glass surfaces, the dock with magnifying tiles, the home-page widgets and the case-study windows adapt design ideas from [macOS-Portfolio](https://github.com/aakashsharma003/macOS-Portfolio) by Akash Sharma and [apple-style-portfolio](https://github.com/itsyujay/apple-style-portfolio) by yujian (larry) xue, both MIT. The code here was written for this site, and no logos, icons or wallpapers were taken from either project. The 3D carousel of the F1 project uses [three.js](https://threejs.org/) (MIT).
