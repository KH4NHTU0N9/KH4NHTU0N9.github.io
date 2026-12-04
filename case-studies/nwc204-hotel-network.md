# CASE-04 — Enterprise Hotel Network (NWC204) & NWC303 Security Labs

- **Subtitle:** VLSM Multi-Site Topology, Switch Hardening, WPA2-Enterprise & AAA
- **Track:** Network Security
- **Role:** Team Lead (NWC204) & Sole Lab Implementer (NWC303)
- **Timeframe:** Aug – Nov 2026
- **Repository:** https://github.com/KH4NHTU0N9/FU_NWC202-PROJECT-HOTEL-NETWORK-SYSTEM-DESIGN

## Problem Context & Tools
Engineered segmented multi-branch network infrastructure and 20+ Packet Tracer security labs using Cisco IOS, VLSM, Inter-VLAN L3, RADIUS/TACACS+ & SSH.

**Tools & Stack:** Cisco IOS, Packet Tracer, VLSM, Inter-VLAN L3, DHCP Snooping, RADIUS/TACACS+, SSH

## Technical Execution & Verified Results
- Allocated VLSM blocks across HQ (Guest /23, Staff /24, Server Farm /27) and Branch over 10.0.0.0/30 WAN, deploying DHCPv4, SLAAC/static IPv6, DNS, HTTP/HTTPS, FTP, Email, NTP, AAA-RADIUS, SSH, and Extended ACL (`ISOLATE_GUEST`).
- Hardened Layer 2 switches in NWC303 labs: dedicated Management/Native/BlackHole VLANs, sticky Port Security, DHCP Snooping trust boundaries, Rapid PVST PortFast & BPDU Guard.
- Configured enterprise Wireless LAN Controller (WLC) with WPA2-Enterprise RADIUS authentication plus Syslog, NTP, and local/server-based TACACS+ VTY access.

## Evidence & Detection Commands
```bash
switchport port-security maximum 2 · ip dhcp snooping · spanning-tree bpduguard enable
aaa new-model · radius server + SSHv2 VTY management isolation (VLAN 99)
```

**Measured Outcome:** Deployed 2-site hotel topology (172.16/172.17 VLSM, WAN /30, 8 services incl. AAA-RADIUS & SSH) plus Port Security, DHCP Snooping, BPDU Guard & WPA2-Enterprise WLC.
