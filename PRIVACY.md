# Privacy Policy

**MCP Icon Forge** (the app) and this repository  
**Last updated:** December 2025  
**Operator:** Simon (portfolio / open-source demo; contact via your GitHub profile or repository issues unless you publish another contact)

This policy describes how the app handles information when you use it in a browser. It is written for a **bring-your-own-key** app with **no first-party backend** operated by the developer.

## Summary

- The developer does **not** run a server that stores your API keys, prompts, or images.
- Image conversion, compression, and SVG tracing run **entirely on your device** in the browser.
- Optional Gemini generation sends data **you choose** directly from your browser to Google.
- This project does not include analytics or advertising SDKs in the source code.

## What the app processes

| Data | Where it goes | How long |
| --- | --- | --- |
| Uploaded images | Browser memory (data URLs / blobs) | Until you close the tab or clear state by refreshing |
| Optimized PNG / SVG downloads | Created locally; saved when you download | You control the file on your device |
| Gemini API key you type | Browser memory only (session) | Until you close the tab or refresh; not written to `localStorage` |
| Prompts sent to Gemini | From your browser to Google | Per [Google’s policies](https://policies.google.com/privacy) |
| Legal consent flag | `localStorage` (`mcp-icon-forge-legal-v`) | Until you clear site data |

## What the developer does not collect

The developer does not receive your API keys, uploads, optimized files, or prompts. If you deploy a fork yourself, **you** are responsible for any hosting, logs, or analytics you add.

## Third-party services

Optional use of [Google Gemini API](https://ai.google.dev/gemini-api/terms) is entirely under your control and their terms.

## Children

This app is not directed at children under 13 (or the minimum age in your country).

## Changes

This file may be updated in the repository. The “Last updated” date will change when it does.

## Contact

For privacy questions about **this repository**, open a GitHub issue or use the contact method on your published profile.