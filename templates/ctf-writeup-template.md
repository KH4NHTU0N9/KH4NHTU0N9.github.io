# [Challenge Name] — CTF Write-up

- **Event / Platform:** `CyLab Academy (picoCTF)` / `TryHackMe` / `CTFtime Event`
- **Category:** `Digital Forensics` | `Network Forensics` | `Web` | `Reverse`
- **Tools Used:** `Wireshark`, `tshark`, `The Sleuth Kit`, `CyberChef`, `Python 3`
- **Difficulty:** `Easy` / `Medium` / `Hard`

---

## 1. Scenario & Objective
Summarize the challenge prompt, provided artifacts (`.pcap`, `.dd`, `.evtx`, `.png`), and what indicator or question needed to be answered.

## 2. Initial Triage & Exclusion Logic
Document what you inspected first and what false leads / baseline noise you ruled out:
```bash
file artifact.bin
sha256sum artifact.bin
exiftool artifact.bin
```

## 3. Step-by-Step Investigation
### Step 1 — Isolate Target Artifact / Traffic
```bash
# Example: tshark / fls / strings filter
tshark -r capture.pcap -Y "dns.qry.type == 10"
```
Explain why this filter or command narrows down the evidence.

### Step 2 — Extract & Decode Payload
Include reproducible script or pipeline steps (avoid hardcoding local machine paths).

## 4. Key SOC / DFIR Takeaway
Summarize the real-world defensive lesson (e.g., detection signal, Event ID, MITRE ATT&CK technique, or secure configuration fix).

---
> **Ethics Note:** Executed strictly inside an authorized CTF sandbox environment.
