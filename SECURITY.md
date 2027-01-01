# Security Policy

## Scope

`holocene-earth-calendar` is a zero-dependency JavaScript/TypeScript library, static RFC 5545 `.ics` feed generator, and static GitHub Pages site. It makes zero network requests at runtime, stores no secrets, and executes no server-side code.

## Reporting a Vulnerability

Please report security issues (for example XSS vectors in `site/`, unsafe `.ics` injection, or workflow supply-chain risks) through GitHub's **Private Vulnerability Reporting** feature on this repository rather than opening a public issue.

## Security Practices

- Static browser code uses strict DOM APIs (`createElement`, `appendChild`, `textContent`, `replaceChildren`) with zero `innerHTML` or `eval`.
- GitHub Pages serves zero external CDN scripts, stylesheets, or fonts.
- GitHub Actions workflows pin third-party actions to full commit SHAs and run `gitleaks` on every PR and push to `main`.
