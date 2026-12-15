# Static deployment

## One Druglord release

Use `output/druglord-hostgator.zip` for the entire game. There is one entry page at `/druglord/`. Police, rival and collector encounters load the street from the same installation and return to the active career. Mercer is a street in that district. The development previews are excluded.

For an upgrade, export the current career from **Settings → Export JSON**. Back up the entire existing hosted directory outside the public web root. Keep the local source project and the browser's site data intact. Extract the ZIP to a fresh folder and check that `index.html`, `sw.js`, `assets/` and `images/` sit directly inside it. Once approved, switch the prepared folder into the original location at the same HTTPS address. Keep the backup for rollback.

Open the original address in the same browser profile, accept **Update available · Reload** if offered and choose **Continue game**. Verify the career and wait for **Offline ready**. New encounters use the rainy district. A previously started North Pier encounter keeps its layout until it ends.

## Building and checking the campaign

1. Use a clean npm installation from the lockfile on Node 22.14. Run the validation steps in README.
2. Run `npm run build`. The postbuild script hashes the complete distribution including images. Plain Vite build alone omits the service worker.
3. Serve the contents of dist together over HTTPS or localhost, under one directory with a trailing slash. Use the normal content types for JavaScript, WebP, SVG, WOFF2 and web manifests. No API, secrets, database service or URL rewriting is needed. Opening the HTML from disk bypasses installation.
4. Serve sw.js, index.html and the manifest with revalidation. Keep public assets accessible without cookies or authentication. The worker caches one variant per static URL. Avoid personalized responses. Publish assets atomically, retaining old hashed bundles for active tabs.
5. Check Offline ready on first load. Install with the browser's installation command or Add to Home Screen. After saving, disconnect, reopen and continue. Verify a portrait, local city, market and health article. Source links need connectivity.
6. For updates, a waiting worker offers Reload. Activation removes older caches under the app prefix. Database upgrades are separate. Back up campaigns before deploying a schema change and test recovery with an older file.

The local build has no public deployment. Device validation remains in BACKLOG.

## HostGator shared hosting

The production build is static. Create an upload ZIP from the repository root on macOS after the checks above.

```sh
npm run build
mkdir -p output
(cd dist && zip -Xqr - * -x '*/.*' > ../output/druglord-hostgator.zip)
unzip -tq output/druglord-hostgator.zip
```

The ZIP has index.html at its root and excludes hidden files. The service worker also excludes hidden files so missing desktop metadata cannot interrupt offline setup. Keep THIRD_PARTY.txt with the game.

After approval to publish, use [HostGator File Manager](https://www.hostgator.com/help/article/file-manager-getting-started). For the primary domain, create an empty directory such as `public_html/druglord/`. For another domain, start from its document root. Upload and extract the ZIP there. Remove the uploaded ZIP once extraction succeeds. Check that `index.html` sits directly inside the game directory. Keep existing site files intact.

Check [HostGator SSL and HTTPS](https://www.hostgator.com/help/article/hostgator-free-ssl) and test the final HTTPS URL with a trailing slash. Use the offline checks above. Saves stay in the browser at that origin. To transfer a local test career, use Settings → Export JSON and import the file on the hosted copy.
