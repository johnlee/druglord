# Static deployment

1. Use a clean npm installation from the lockfile on Node 22.14. Run the validation steps in README.
2. Run `npm run build`. The postbuild script hashes the complete distribution including images. Plain Vite build alone omits the service worker.
3. Serve the contents of dist together over HTTPS or localhost, under one directory with a trailing slash. Use the normal content types for JavaScript, WebP, SVG, WOFF2 and web manifests. No API, secrets, database service or URL rewriting is needed. Opening the HTML from disk bypasses installation.
4. Serve sw.js, index.html and the manifest with revalidation. Keep public assets accessible without cookies or authentication. The worker caches one variant per static URL. Avoid personalized responses. Publish assets atomically, retaining old hashed bundles for active tabs.
5. Check Offline ready on first load. Install with the browser's installation command or Add to Home Screen. After saving, disconnect, reopen and continue. Verify a portrait, local city, market and health article. Source links need connectivity.
6. For updates, a waiting worker offers Reload. Activation removes older caches under the app prefix. Database upgrades are separate. Back up campaigns before deploying a schema change and test recovery with an older file.

The local build has no public deployment. Device validation remains in BACKLOG.
