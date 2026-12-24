# SIFTKOR Website

Static multi-page corporate website for SIFTKOR (`siftkor.com`), covering modular AISI 304 and 316L ultrasonic fine sifters, circular tumbler screeners, negative-pressure bag dump stations, sanitary vacuum feeders, and replacement consumables.

## Branches

- `main`: Website source templates, data modules, public assets (self-hosted WOFF2 fonts, SVG wordmarks, optimized imagery, GEO text files, Apache rules, and the v1.0 English catalog PDF), and the static build script.
- `hostinger-dist`: Clean deterministic static build output published directly to hosting.

## Local Build

Requires Node.js 20 or newer with zero external runtime packages:

```bash
node scripts/build.mjs
```

The command generates the complete static site (22 indexable routes, `404.html`, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, and static assets) inside `dist/`.

## Contact

- Website: https://siftkor.com
- Email: sales@siftkor.com
