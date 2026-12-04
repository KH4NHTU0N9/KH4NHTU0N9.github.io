# CASE-01 — Incident Investigation: DNS Tunneling & HTTP C2 Beaconing

- **Subtitle:** FPTU IAO202 Group 07 · Lab Architecture, PCAP Telemetry & IR Playbook
- **Track:** SOC & DFIR
- **Role:** Team Lead – Lab Setup & Quantitative Investigation
- **Timeframe:** Oct – Nov 2026
- **Report PDF:** [Final Report — Group 07, Topic 7](../assets/reports/iao202-final-report-group07.pdf)
- **PCAP & Scripts Archive:** https://drive.google.com/drive/folders/1y0F0BEV9a5akRi9MuvRkCgfRTLdUUtW2

## Problem Context & Tools
Simulated `iodine` DNS tunneling and periodic HTTP beaconing across Ubuntu 24.04 VMs (UTM + Tailscale CGNAT) over an 85-minute Run 2 capture using `tcpdump`, `tshark`, Python, VirusTotal, AbuseIPDB, and a 1,000,000-domain Cisco Umbrella baseline.

**Tools & Stack:** `tcpdump`, Wireshark, `tshark`, Python (`pandas`/`numpy`/`tldextract`), VirusTotal, AbuseIPDB, MITRE ATT&CK

## Technical Execution & Verified Results
- Configured attacker (`100.105.159.28`) and victim (`100.113.162.55`) Ubuntu 24.04 VMs using `iodine -r` (`dns0`) and scheduled HTTP `beacon.py` (`TCP/8080`, 37s interval).
- Quantified HTTP beacon periodicity across 138 requests: mean `37.000262 s`, median `37.000205 s`, SD `1.32 ms`, CV `0.000036` — proving `CV < 0.01` catches 138/138 beacons.
- Quantified 1,364 unique DNS NULL queries (`98.8%` answered, median gap `4.007 s`, CV `0.239`); benchmarked against 1M Cisco Umbrella names showing entropy `> 3.5` causes `17.8%` false positives whereas protocol/resolver/volume behavioral rules (`D1–D4`) achieve `100%` detection with `0` false positives.
- Verified SHA-256 hashes, proved reputation lookups fail on CGNAT IPs (`0/92` VT), mapped MITRE ATT&CK `T1071.004`, `T1572`, `T1071.001`, and authored concrete `Detect–Contain–Eradicate–Recover` checks.

## Evidence & Detection Commands
```bash
tshark -r cap.pcap -Y "dns.flags.response==0 && dns.qry.type==10"  # D1: 1,364 tunnel hits, 0 normal
CV = std(Δt) / mean(Δt) < 0.01                                     # D4: 138 HTTP beacons (CV 0.000036)
```

**Measured Outcome:** Quantified 1,364 DNS NULL queries (CV 0.239, 98.8% answered) vs. 138 HTTP beacons (37.0003s ± 1.32ms, CV 0.000036); benchmarked entropy (17.8% Umbrella FP) vs. behavioral rules (D1–D4, 0 FP).
