# WU-12 — Web Auth Triage: Crack the Gate 1 & Old Sessions

- **Platform:** CyLab Security Academy
- **Category:** Web & Auth
- **Tools Used:** HTTP Headers, HTML Source Audit, ROT13, Cookie Inspection

## Summary
Inspected client-exposed HTML comments, decoded custom developer override headers, and analyzed weak session cookie mechanics.

## Investigation Steps & Methodology
1. Reviewed HTML/JS responses and decoded ROT13-obfuscated developer diagnostic comments revealing a hidden HTTP verification header.
2. Replayed request with the expected custom authentication header to verify authorization logic behavior.
3. Analyzed session cookie tokens and expiration/privilege checks in Old Sessions to document why server-side session binding is mandatory.

## Key SOC / DFIR Takeaway
Highlights common authentication anti-patterns (header-based auth trust, obfuscated comments in production, unvalidated client cookies).
