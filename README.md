# Portfolio

My portfolio, built with [Astro](https://astro.build). Every push to `main` is tested, built and published by Vercel. Other branches get their own preview link.

```bash
npm install
npm run dev      # preview at localhost:4321
npm test         # checks the quant maths against the original project
npm run build
```

| To change | Edit |
|---|---|
| Name, intro, links, experience, education | `src/data/profile.ts` |
| A project | `src/content/work/` (one file per project, a new file adds a project) |
| Portrait | add `src/assets/portrait.jpg` |
| Replication report | add `public/reports/commodity-ml-replication.pdf` |
| CV | `cv/cv.html`, then `npm run cv` |

The portrait and report show up on the site once the files exist.

In a project file, `line` is the sentence on the home page. `size: main` gives a full project, `small` a single line. `page: false` means no page of its own.
