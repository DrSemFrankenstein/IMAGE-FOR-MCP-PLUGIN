# Publish on GitHub Pages

**Repository:** [DrSemFrankenstein/IMAGE-FOR-MCP-PLUGIN](https://github.com/DrSemFrankenstein/IMAGE-FOR-MCP-PLUGIN)

## Live app URL

https://drsemfrankenstein.github.io/IMAGE-FOR-MCP-PLUGIN/

(Path matches the repo name; the workflow sets `VITE_BASE_PATH` automatically.)

## One-time setup (if the site is 404)

1. Open [Settings → Pages](https://github.com/DrSemFrankenstein/IMAGE-FOR-MCP-PLUGIN/settings/pages)
2. Under **Build and deployment → Source**, choose **Deploy from a branch**
3. **Branch:** `gh-pages` / **Folder:** `/ (root)`
4. Save, then wait 1–2 minutes

## Automatic deploy

Every push to `main` runs [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml):

1. `npm ci` and `npm run build` with the correct base path  
2. Pushes `dist/` to the **`gh-pages`** branch via `peaceiris/actions-gh-pages`

To redeploy manually: **Actions → Deploy GitHub Pages → Run workflow**.

## Local preview with Pages base path

```powershell
cd "C:\Projects\POCs\Demo4\IMAGE FOR MCP PLUGIN"
$env:VITE_BASE_PATH="/IMAGE-FOR-MCP-PLUGIN/"
npm run build
npm run preview
```