# WU-03 — Rogue Tower — Cellular IMSI Leak & XOR Exfiltration

- **Platform:** picoCTF 2026
- **Category:** Network & Logs
- **Tools Used:** Wireshark, CyberChef, Known-Plaintext XOR, Hex Decode

## Summary
Correlated rogue UDP broadcast beacons with cleartext HTTP User-Agent IMSI leaks and reconstructed multi-packet XOR exfiltration.

## Investigation Steps & Methodology
1. Filtered `udp.port == 55000` in Wireshark and hex-decoded payload revealing `UNAUTHORIZED-TEST-NETWORK PLMN=00101 CELLID=94309`.
2. Filtered `http.user_agent` to identify compromised endpoint (`10.100.0.25`) registering to `CELL:94309` while leaking cleartext `IMSI:310410743419304`.
3. Filtered `http.request.method == "POST"` across 6 `/upload` chunks (`application/octet-stream`), reassembling Base64 payload (`48` chars -> `34` raw bytes).
4. Applied Known-Plaintext XOR against expected flag wrapper (`academy{`) to recover repeating key `43419304` (tail of IMSI) in CyberChef and decrypt full data.

## Key SOC / DFIR Takeaway
Classic SOC correlation workflow: pivot from anomalous UDP discovery traffic -> endpoint identifier -> outbound POST exfiltration stream.
