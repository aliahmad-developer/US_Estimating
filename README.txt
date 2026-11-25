US ESTIMATING — DEEP OPTIMIZATION / RELEASE CANDIDATE

BASELINE
Reconstructed from src.rar + public.rar + last Evidence-Based Optimization patch,
and the uploaded Next configuration. Latest Lighthouse reports are desktop and
contain development-only chunks; they are not production baseline measurements.

INSTALLATION (Windows PowerShell, project root)
1. Stop dev/start, review your working tree, commit the restored baseline, and
   create a dedicated optimization branch. Extract this ZIP OUTSIDE the project.
2. Preview: node "C:\path\to\patch\apply.mjs" . --remove-legacy
3. Apply:   node "C:\path\to\patch\apply.mjs" . --apply --remove-legacy
   This verifies the audited source hashes (including normalized CRLF variants),
   backs up changed/deleted files in .usestimating-deep-backup-*, and refuses to
   modify unexpected files. Leave off --remove-legacy to retain the unimported files.
   Do not bypass a refusal: new or modified source may invalidate the CSS audit.
4. Run npm run typecheck, npm run lint, npm run build, separately. Stop on failure.
5. Run npm run start -- --port 3100. Open http://localhost:3100, /about, /services.
6. Read-only HTTP verification:
   node "C:\path\to\patch\verify-release.mjs" http://localhost:3100
   The script verifies canonical URLs, sitemap, published/staged status, invalid
   trade 404, metadata, legacy redirects, and absence of known dev runtime markers.
   The local noindex header is intentional. Only after deployment, the same
   script can be run with https://usestimating.com explicitly.
7. Compare all layouts and real client interactions against the baseline, then
   run Lighthouse three times on desktop and mobile and compare medians.

CSS
Global source: 2,347,863 -> 569,572 bytes (75.74% reduction).
Gzip of source (Node zlib defaults): 397,093 -> 105,679 bytes.
Removed 12,339 unreachable whole rules, 13,407
unreachable selector branches (including those in removed whole rules),
83 exact earlier duplicate rules, 385 empty media blocks.
Route-scoped simple selectors were analyzed against their transitive TS/TSX source
inventory. Dynamic class prefixes, functional pseudos, escaped/attribute selectors,
keyframes, global rules, and ambiguous selectors were conservatively retained.
No CSS was moved or reimported. All other active stylesheets are unchanged.
14 unimported src/styles/routes/*.css leftovers total 2,382,106 source bytes;
removing them improves repository cleanliness, not loaded CSS by itself.

PERFORMANCE / SEO
Persistent nav/footer auto-prefetch disabled; link URLs, sticky behavior and markup
preserved. Trade-off: a cold link click can be slower. Home scroll-story layout
reads grouped before writes; repeated class, text and style writes avoided; RAF
cancelled on unmount. Homepage hero uses existing quality tier 75 rather than 82;
original artwork untouched. Header/footer accessible names corrected. Breadcrumb
JSON-LD added to 32 published inner URLs (8 general, 4 service, 20 trade).
10 exact legacy PHP URLs permanently redirected to relevant current pages; existing
3 redirects preserved. Payment PHP path deliberately left unmapped because payments
are outside redesign scope. No broad wildcard redirects or indexability expansion.

VALIDATION
56 TS/TSX modules transpiled for syntax, 15 retained CSS files parsed, all local
imports resolved, existing JSX class attributes unchanged, 33 unique sitemap URLs
and breadcrumb schema verified, 13 redirect definitions checked.
35 page fixtures x 3 viewport widths (390, 768, 1440) = 105 matched comparisons,
with two states per fixture. Chromium computed-style/geometry comparison after
layout stabilization, using the source's rendered markup and local assets, mocked
React/Next components and initial state; reduced-motion mode. Four representative
screenshots were pixel-identical in a targeted CSS-only comparison.
This is not a full Next browser/runtime regression test. Actual interactive states,
production hydration, animations and final Lighthouse remain to be tested locally.
The pinned npm install failed offline: zod-validation-error@4.0.2 not cached.
No production build or new Lighthouse score was obtained in this environment.
No user source was changed directly; only this changes-only archive is delivered.
