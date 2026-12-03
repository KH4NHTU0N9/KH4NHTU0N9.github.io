# [Lab Title] — Home Lab & Incident Investigation Case Study

- **Author:** Tran Khanh Tuong (`@KH4NHTU0N9`)
- **Track:** `SOC Monitoring` | `Network Hardening` | `PCAP Forensics`
- **MITRE ATT&CK / Controls:** `T1071.004`, `T1041` (or Cisco Port Security / DHCP Snooping)

---

## 1. Problem Context & Scope
Describe the operational scenario, isolated topology, and exact security question the lab tests.

## 2. Topology & Lab Architecture
Insert a Mermaid diagram or ASCII topology showing VMs, IP/VLAN allocation, and capture points:
```text
[Victim VM / Endpoint] ---> [Monitor / tcpdump / Switch Mirror] ---> [Simulated C2 / Server]
```

## 3. Implementation & Data Collection
Document exact configuration, capture commands, and evidence integrity checks:
```bash
tcpdump -i tailscale0 -w capture.pcap
sha256sum capture.pcap
```

## 4. Quantitative Analysis & Detection Findings
| Signal / Metric | Normal Baseline | Anomalous / Test Run | Detection Rule |
| :--- | :--- | :--- | :--- |
| Inter-arrival CV | High variance | `< 0.01` | Flag periodic beaconing |
| Subdomain Entropy | `< 3.0` | `> 3.5` | Flag encoded DNS tunneling |

## 5. Incident Response Playbook / Hardening Steps
1. **Detect:** Alert conditions / SIEM query / `tshark` filter.
2. **Contain:** Network ACL / host isolation steps.
3. **Eradicate:** Process / persistence removal (`cron`, `/etc/hosts`, service units).
4. **Recover & Lessons Learned:** Baseline monitoring adjustments and false-positive notes.

---
> **Authorization:** All tests were performed inside an isolated personal/university lab subnet.
