# Threat model

Last reviewed: 2026-12-13. Update this when the app gains a server, uploads, sharing, accounts or new third-party services.

## What the app is

A static website hosted on Vercel. There is no server code, no accounts, no database and no paid APIs. All camera processing runs in the visitor's browser.

## Data

| Data                                     | Where it lives                                          | Sent anywhere? |
| ---------------------------------------- | ------------------------------------------------------- | -------------- |
| Live webcam frames (faces, so sensitive) | Browser memory only                                     | No             |
| Captured photos and strips               | Browser memory, then downloaded to the visitor's device | No             |
| Logs                                     | None kept by the app                                    | No             |

## Who can reach what

Anyone with the URL can use the site. There are no roles and no admin area. Vercel account access is the only privileged access.

## Entry points

- The camera stream (`getUserMedia`).
- URL and query parameters (a theme choice later).
- npm dependencies bundled into the site.
- Files the page loads: only from our own origin. MediaPipe model and wasm files will be self-hosted, not loaded from a CDN.

## Worst realistic outcomes

| #   | Outcome                                          | How it could happen                                       | What counters it                                                                                |
| --- | ------------------------------------------------ | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1   | Camera frames sent off the device                | A compromised npm package or an added third-party script  | CSP `connect-src 'self'`, few dependencies, committed lockfile, `npm audit`, Dependabot, CodeQL |
| 2   | Page defaced or script injected                  | XSS through outside data in the DOM, or a bad dependency  | CSP with no inline scripts, no `innerHTML` with outside data, Biome lint                        |
| 3   | Another site uses the camera through ours        | Embedding the booth in an iframe                          | `frame-ancestors 'none'`, `Permissions-Policy: camera=(self)`                                   |
| 4   | The next person sees a previous visitor's photos | Photos kept in browser storage on a shared kiosk device   | Rule: keep photos in memory only, and give a clear "new session" reset                          |
| 5   | Hosting bill or quota shock                      | Large model files hotlinked or downloaded again and again | Long cache headers on hashed assets; Vercel spend limits (account setting)                      |

## Checklist used

- [OWASP ASVS 5.0.0](https://asvs.owasp.org/), Level 1. The app has no accounts, payments or server, so the authentication, session, access-control and server-side input chapters do not apply today.
- [OWASP Top 10:2025](https://top10.owasp.org/2025/). The items that apply now are A02 Security Misconfiguration (headers, CSP) and A03 Software Supply Chain Failures (dependencies, CI actions).

## Rules for future features

- Keep all camera processing in the browser. Any feature that sends images to a server needs this model updated first.
- Do not store photos in `localStorage` or `IndexedDB` without a clear reason and a delete path.
- Any new origin the page loads from must be added to the CSP on purpose and listed here.
