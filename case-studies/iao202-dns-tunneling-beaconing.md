# CASE-01 — Incident Investigation: DNS Tunneling & HTTP C2 Beaconing

- **Subtitle:** FPTU IAO202 Group 07 · Lab Architecture, PCAP Telemetry & IR Playbook
- **Track:** SOC & DFIR
- **Role:** Team Lead – Lab Setup & Quantitative Investigation
- **Timeframe:** Oct 2026

## Problem Context & Tools
Simulated iodine DNS tunneling & HTTP beaconing across Ubuntu 24.04 VMs (UTM + Tailscale) using tcpdump, tshark, Python, VirusTotal & MITRE ATT&CK.

**Tools & Stack:** tcpdump, Wireshark, tshark, Python, VirusTotal, AbuseIPDB, MITRE ATT&CK

## Technical Execution & Verified Results
- Configured attacker (100.105.159.28) and victim (100.113.162.55) Ubuntu 24.04 VMs using iodine -r (dns0) and scheduled HTTP beacon.py (TCP/8080, 37s interval).
- Quantified beacon periodicity via inter-arrival stats: mean 37.0003s, SD 0.0029s, CV 0.000079 — proving CV < 0.01 detects 56/56 beacons while DNS tunneling (CV 0.575) requires NULL query type and entropy/length filtering.
- Verified PCAP integrity with SHA-256 hashes, ran VirusTotal/AbuseIPDB checks (showing reputation blocklists miss CGNAT IPs at 0/91), mapped T1071.004 / T1572 / T1071.001 / T1041, and authored Detect-Contain-Eradicate-Recover steps.

## Evidence & Detection Commands
```bash
tshark -Y "dns.qry.type == 10"  # Flags 222 NULL queries to group07.iao202.local
CV = std(Δt) / mean(Δt) < 0.01  # Isolates all 56 periodic HTTP beacons (270 B frame)
```

**Measured Outcome:** Quantified 222 DNS NULL queries (CV 0.575; 26 entropy >3.5; 45 flagged) vs. 56 HTTP beacons (37.0003s ± 2.9ms, CV 0.000079); delivered Kill Chain timeline & 4-phase IR playbook.
