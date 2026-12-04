# Security

**MCP Icon Forge** processes images locally in the browser. Optional calls go directly to `generativelanguage.googleapis.com` with **your** API key.

## Practices in this repo

- No first-party backend; no server-side storage of keys or images  
- API keys kept in React state for the session (not `localStorage`)  
- Upload size capped in client code (15 MB)  
- Content-Security-Policy meta tag in `index.html` (tighten further on your host if needed)  
- Dependencies pinned in `package-lock.json`; run `npm audit` before deploy  

## Reporting

If you find a security issue in this repository, open a private GitHub security advisory or an issue with minimal public detail until fixed.