# CASE-06 — ShieldURL — Rate-Limited & Validated URL Shortener

- **Subtitle:** Secure Backend Architecture · Redis Rate Limiting, CSPRNG & Automated Tests
- **Track:** AppSec & Edge AI
- **Role:** Full-Stack & Security Engineer
- **Timeframe:** Jul 2026
- **Repository:** https://github.com/KH4NHTU0N9/TOOL-LINK-SHORTEN-WEBSITE

## Problem Context & Tools
Public URL shorteners face automated enumeration, open-redirect/XSS payloads, and burst traffic abuse unless enforced at the cache and validation layers.

**Tools & Stack:** Node.js (Express), Redis, MongoDB, React (Vite), Docker Compose, CSPRNG Base62

## Technical Execution & Verified Results
- Replaced predictable sequential IDs with CSPRNG Base62 token generation (`base62.js`) to mitigate link enumeration.
- Added strict URL input validation (`validator.js`) blocking XSS/unsafe schemes alongside Redis-backed distributed rate limiting (`security.js`).
- Containerized MongoDB + Redis via `docker-compose.yml` with TTL index expiration and automated API security test suite (`test_api.js`).

## Evidence & Detection Commands
```bash
backend/src/utils/base62.js + validator.js + config/security.js
Automated abuse & validation verification via test_api.js
```

**Measured Outcome:** Implemented CSPRNG Base62 short-ID generation, strict XSS/injection URL validation, Redis caching (<5ms redirect) + distributed rate limiting, MongoDB TTL expiry, and automated security checks (test_api.js).
