# WU-09 — Wireshark doo dooo do doo... — Noise Suppression & Stream Pivot

- **Platform:** CyLab Academy · picoCTF
- **Category:** Network & Logs
- **Tools Used:** Wireshark, Display Filters, Follow HTTP Stream, tr / ROT13

## Summary
Eliminated >90% WS-Management POST noise traffic in one filter to isolate anomalous GET stream and decode ROT13 payload.

## Investigation Steps & Methodology
1. Diagnosed flooding `POST /wsman/subscriptions/...` frames as background Windows Remote Management noise.
2. Applied exclusion filter `http && !(http.request.method == "POST")` narrowing 987 packets down to 2 outlier frames (`823`, `962`).
3. Followed HTTP stream on Packet `823` and decoded `cvpbPGS{...}` with `tr "A-Za-z" "N-ZA-Mn-za-m"` (ROT13).

## Key SOC / DFIR Takeaway
Core SOC triage principle: suppress high-volume benign baseline noise first so outlier C2/data flows surface immediately.
