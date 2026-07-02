# Deploying this build

The `dist/` folder in this package is the verified production build
(`npm run build`, confirmed serving correctly via `vite preview` — see the
Sprint 1 report). It's a static site: HTML + CSS + one JS bundle, no server
required.

## Fastest options (pick one)

**Vercel / Netlify (drag-and-drop):**
Go to vercel.com/new or app.netlify.com/drop and drag the `dist/` folder in.
You'll get a live URL in under a minute. No config needed.

**Vercel CLI:**
```bash
npm i -g vercel
vercel deploy dist --prod
```

**Netlify CLI:**
```bash
npm i -g netlify-cli
netlify deploy --dir=dist --prod
```

**Any static host** (S3+CloudFront, GitHub Pages, Cloudflare Pages, your own
nginx): upload the contents of `dist/` as-is. It's a single-page app with no
client-side routing configured, so no special rewrite rules are needed.

## Rebuilding from source

```bash
npm install
npm run typecheck   # 0 errors
npm run lint        # 0 errors, 0 warnings
npm test            # 70/70 passing
npm run build        # outputs to dist/
npm run preview      # serve the build locally on http://localhost:4173 to sanity-check before deploying
```
