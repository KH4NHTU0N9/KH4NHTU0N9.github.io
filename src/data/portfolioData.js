/**
 * Single source of truth for Tran Khanh Tuong (@KH4NHTU0N9)
 * SOC Analyst Portfolio, Forensics Write-up Archive, and 1-Page A4 CV.
 */

export const PORTFOLIO_DATA = Object.freeze({
  profile: Object.freeze({
    fullName: 'Tran Khanh Tuong',
    nativeName: 'Trần Khánh Tường',
    handle: 'KH4NHTU0N9',
    studentId: 'SE211449',
    targetRole: 'SOC Analyst Intern',
    secondaryRoles: 'Digital Forensics (DFIR) · Network Security · Linux Ops',
    headline:
      'Information Security undergraduate building reproducible packet-analysis pipelines, disk/memory forensics workflows, Linux auto-healing monitors, and hardened network topologies.',
    careerObjective:
      'Information Assurance undergraduate at FPT University (GPA 8.57/10, 2× Honorable Student; Cisco CyberOps Associate & 2× CCNA) targeting a SOC Analyst Intern role. Hands-on experience in PCAP intrusion analysis (tcpdump, tshark, MITRE ATT&CK), DFIR triage (88 CyLab solves, 25+ write-ups), Linux systemd telemetry, and Cisco switch/AAA hardening.',
    location: 'Ho Chi Minh City, Vietnam',
    email: 'khanhtuong2302@gmail.com',
    phoneDisplay: '0901 776 487',
    phoneHref: 'tel:+84901776487',
    university: 'FPT University, Ho Chi Minh City',
    degree: 'B.Eng. in Information Assurance (Cybersecurity)',
    period: '2025 – 2029',
    gpa: '8.57 / 10 (Current Term)',
    availability: 'Open to SOC Analyst Internships',
    links: Object.freeze({
      portfolio: 'https://kh4nhtu0n9.github.io/',
      cvPage: './cv.html',
      github: 'https://github.com/KH4NHTU0N9',
      cylab: 'https://learn.cylabacademy.org/users/kh4nhtu0n9',
      tryhackme: 'https://tryhackme.com/p/KH4NHTU0NG',
      telegram: 'https://t.me/KH4NHTU0NG',
      // Paste your full https://www.linkedin.com/in/<slug>/ URL below when ready:
      linkedin: '',
    }),
  }),

  telemetrySnapshot: Object.freeze({
    incidentMetrics: Object.freeze([
      Object.freeze({
        channel: 'DNS Tunneling (iodine -r)',
        protocol: 'UDP / 53 · NULL Qry',
        requests: '1,364 queries',
        interval: '4.007s median (98.8% ok)',
        cv: '0.239',
        signal: 'D1-D3 rules catch 100% · 0/40 baseline FP',
        severity: 'amber',
      }),
      Object.freeze({
        channel: 'HTTP C2 Beaconing (beacon.py)',
        protocol: 'TCP / 8080 · GET',
        requests: '138 requests',
        interval: '37.0003s ± 1.32ms',
        cv: '0.000036',
        signal: 'Fixed 270B frame · CV < 0.01 catches 100%',
        severity: 'cyan',
      }),
    ]),
    practiceMetrics: Object.freeze([
      Object.freeze({ label: 'CyLab / picoCTF', value: '88 Solved', detail: '43 Easy · 44 Medium · 1 Hard · 9 Paths' }),
      Object.freeze({ label: 'CTF Documentation', value: '25+ Write-ups', detail: 'Disk/RAM, EVTX, PCAP, Git, Steg' }),
      Object.freeze({ label: 'Academic Standing', value: '8.57 / 10', detail: '2x Honorable Student (Sp26, Su26)' }),
      Object.freeze({ label: 'Networking Labs', value: '20+ Packet Tracer', detail: 'L3 Switch, PortSec, DHCP Snoop, AAA' }),
    ]),
    ethicsScope:
      'Every packet capture, memory dump analysis, wireless frame diagnostic, and security audit presented in this portfolio was executed exclusively in isolated university lab networks, personal test hardware, or authorized CTF sandboxes (CyLab Academy / TryHackMe).',
  }),

  caseStudies: Object.freeze([
    Object.freeze({
      id: 'CASE-01',
      category: 'soc',
      categoryLabel: 'SOC & DFIR',
      featuredOnCv: true,
      cvTitle: 'DNS Tunneling & HTTP C2 Beaconing Investigation (IAO202)',
      cvRole: 'Team Lead – Lab Setup',
      title: 'Incident Investigation: DNS Tunneling & HTTP C2 Beaconing',
      subtitle: 'FPTU IAO202 Group 07 · Lab Architecture, PCAP Telemetry & IR Playbook',
      timeframe: 'Oct – Nov 2026',
      role: 'Team Lead – Lab Setup & Quantitative Investigation',
      repoUrl: null,
      reportUrl: './assets/reports/iao202-final-report-group07.pdf',
      reportLabel: 'Final Report PDF ↗',
      demoUrl: 'https://drive.google.com/drive/folders/1y0F0BEV9a5akRi9MuvRkCgfRTLdUUtW2',
      demoLabel: 'Evidence & PCAPs (Drive) ↗',
      slidesUrl: null,
      slidesLabel: null,
      extraLinks: Object.freeze([]),
      cvFormula: {
        context:
          'Simulated iodine DNS tunneling & HTTP beaconing across Ubuntu 24.04 VMs (UTM + Tailscale) using tcpdump, tshark, Python, Cisco Umbrella 1M baseline & MITRE ATT&CK.',
        tools: 'tcpdump, Wireshark, tshark, Python, VirusTotal, AbuseIPDB, MITRE ATT&CK',
        result:
          'Quantified 1,364 DNS NULL queries (CV 0.239, 98.8% answered) vs. 138 HTTP beacons (37.0003s ± 1.32ms, CV 0.000036); benchmarked entropy (17.8% Umbrella FP) vs. behavioral rules (D1–D4, 0 FP).',
      },
      summary:
        'Built a two-node Ubuntu 24.04 attack/victim lab over Tailscale CGNAT and analyzed captured 85-minute PCAPs against a 1M Cisco Umbrella baseline to separate timing vs. protocol detection rules.',
      highlights: Object.freeze([
        'Configured attacker (100.105.159.28) and victim (100.113.162.55) Ubuntu 24.04 VMs using iodine -r (dns0) and scheduled HTTP beacon.py (TCP/8080, 37s interval).',
        'Quantified beacon periodicity via inter-arrival stats: 138 requests, mean 37.000262s, SD 1.32ms, CV 0.000036 (CV < 0.01 catches 138/138 beacons), while DNS tunneling sent 1,364 unique NULL queries (CV 0.239).',
        'Tested rules against 1,000,000 Cisco Umbrella domains + 40 normal baseline queries: entropy > 3.5 flagged 17.8% false positives while NULL type / resolver-bypass / volume rules (D1–D4) achieved 100% detection and 0 FP.',
      ]),
      mitreTags: Object.freeze(['T1071.004', 'T1572', 'T1071.001', 'Kill Chain', 'Diamond Model']),
      evidenceSnippets: Object.freeze([
        'tshark -r cap.pcap -Y "dns.flags.response==0 && dns.qry.type==10"  # D1: 1,364 tunnel hits, 0 normal',
        'CV = std(Δt) / mean(Δt) < 0.01  # D4: isolates all 138 periodic HTTP beacons (CV 0.000036)',
      ]),
    }),
    Object.freeze({
      id: 'CASE-02',
      category: 'linux',
      categoryLabel: 'Linux & Automation',
      featuredOnCv: true,
      cvTitle: 'AI Service Monitor v3.0 — Linux Auto-Healing & Log RCA',
      cvRole: 'Systems & Automation',
      title: 'AI Service Monitor v3.0 — Linux Auto-Healing & Log RCA',
      subtitle: 'FU_OSG203 · CentOS 10 Systemd Watchdog & Real-Time Log Triage',
      timeframe: 'Jul 2026',
      role: 'Systems & Automation Engineer',
      repoUrl: 'https://github.com/KH4NHTU0N9/FU_OSG203_UsingAIToMonitoringSystemCTL',
      reportUrl: './assets/reports/osg203-topic12-report.pdf',
      reportLabel: 'Report PDF ↗',
      demoUrl: 'https://drive.google.com/file/d/1EfhWCxVk5MubSNVSB7tVIMB_CezSyOqc/view?usp=drive_link',
      demoLabel: 'Video Demo ↗',
      slidesUrl: null,
      slidesLabel: null,
      extraLinks: Object.freeze([]),
      cvFormula: {
        context:
          'Built automated CentOS 10 daemon recovery & log triage pipeline using GNU Bash, systemd timers, journalctl, Python (Flask), Groq Llama 3.1 & Gmail SMTP.',
        tools: 'CentOS 10, GNU Bash, systemd, journalctl, Python (Flask), Groq Llama 3.1, SMTP',
        result:
          'Polls every 5s to auto-restart crashed services (httpd, sshd, crond, mariadb, nginx), monitors CPU/RAM/Disk (90/85/90%), classifies crash vs. manual stop, and pushes live alerts.',
      },
      summary:
        'Automated Linux service availability monitoring combining deterministic systemd healing with structured journalctl incident classification.',
      highlights: Object.freeze([
        'Built lightweight Bash agent scheduled every 5 seconds via systemd timers to monitor daemon health and capture CPU/RAM/Disk metrics.',
        'Extracted trailing 50 lines of journalctl logs on failure to distinguish SIGKILL/OOM/segfault anomalies from intentional admin systemctl stop events.',
        'Built live 1-second-refresh Flask dashboard with severity grading (LOW to CRITICAL) and automated Gmail SMTP incident reports.',
      ]),
      mitreTags: Object.freeze(['Linux Ops', 'systemd', 'journalctl', 'Auto-Healing', 'Alerting']),
      evidenceSnippets: Object.freeze([
        'journalctl -u <service> -n 50 --no-pager  # Automated failure context extraction',
        'Thresholds: CPU > 90% · RAM > 85% · Disk > 90% -> Proactive pre-outage alert',
      ]),
    }),
    Object.freeze({
      id: 'CASE-03',
      category: 'embedded',
      categoryLabel: 'Embedded & Security Audit',
      featuredOnCv: true,
      cvTitle: 'RTL8720DN Wireless Suite & CWE Security Audit',
      cvRole: 'Firmware & Security Audit',
      title: 'RTL8720DN Wireless Diagnostics Suite & CWE Security Audit',
      subtitle: 'Dual-Band 2.4/5GHz Wi-Fi & BLE Firmware + Memory-Safety Remediation',
      timeframe: 'Jul 2026',
      role: 'Firmware Architect & Security Auditor',
      repoUrl: 'https://github.com/KH4NHTU0N9/RLT8720dn-MULTI-ATTACK-TOOLS-FOR-WIFI-AND-BLUETOOTH',
      reportUrl: './assets/reports/rtl8720dn-security-audit.pdf',
      reportLabel: 'Security Audit PDF ↗',
      demoUrl: null,
      demoLabel: null,
      slidesUrl: null,
      slidesLabel: null,
      extraLinks: Object.freeze([
        Object.freeze({
          href: 'https://github.com/KH4NHTU0N9/RLT8720dn-MULTI-ATTACK-TOOLS-FOR-WIFI-AND-BLUETOOTH/blob/main/SECURITY_AUDIT.md',
          label: 'Audit Markdown ↗',
        }),
      ]),
      cvFormula: {
        context:
          'Audited and modularized dual-band Wi-Fi 2.4/5GHz & BLE firmware for RTL8720DN (~250 KB FreeRTOS heap) using C/C++17, AmebaD SDK, LwIP, ASan & UBSan.',
        tools: 'C / C++17, Realtek AmebaD SDK 3.1.9, FreeRTOS, LwIP, ASan, UBSan',
        result:
          'Resolved 12 defects (SEC-01..SEC-12 across CWE-121, CWE-79, CWE-125, CWE-400, CWE-362) with lock-free staging and verified 355 host C++17 ASan + UBSan assertions.',
      },
      summary:
        'Full codebase security remediation and modular refactor of a dual-band 802.11 & BLE diagnostics firmware with dedicated SECURITY_AUDIT.md documentation.',
      highlights: Object.freeze([
        'Eliminated stack VLA overflow (CWE-121) using fixed 512 B bounds, enforced 6144 B HTTP request limits (413/400 rejections), and sanitized SSIDs/BLE names via streamed HTML escaping (CWE-79).',
        'Replaced unsynchronized promiscuous RX callback writes with lock-free staging to eliminate FreeRTOS semaphore deadlocks and use-after-free risks (CWE-362 / CWE-416).',
        'Verified zero compiler warnings under AmebaD CLI (--warnings all) alongside 4 host C++17 test suites totaling 355 AddressSanitizer/UBSan assertions.',
      ]),
      mitreTags: Object.freeze(['CWE-121', 'CWE-79', 'CWE-362', 'CWE-400', 'ASan/UBSan', '802.11/BLE']),
      evidenceSnippets: Object.freeze([
        'SECURITY_AUDIT.md: SEC-01..SEC-12 remediated across HTTP parser, BLE TLV & 802.11 framer',
        'Host verification: 355 C++17 assertions passing under -fsanitize=address,undefined',
      ]),
    }),
    Object.freeze({
      id: 'CASE-04',
      category: 'linux',
      categoryLabel: 'Network Security',
      featuredOnCv: true,
      cvTitle: 'Enterprise Hotel Network (NWC204) & NWC303 Security Labs',
      cvRole: 'Network Lead',
      title: 'Enterprise Hotel Network (NWC204) & NWC303 Security Labs',
      subtitle: 'VLSM Multi-Site Topology, Switch Hardening, WPA2-Enterprise & AAA',
      timeframe: 'Aug – Nov 2026',
      role: 'Team Lead (NWC204) & Sole Lab Implementer (NWC303)',
      repoUrl: 'https://github.com/KH4NHTU0N9/FU_NWC202-PROJECT-HOTEL-NETWORK-SYSTEM-DESIGN',
      reportUrl: './assets/reports/nwc204-hotel-networking-report.pdf',
      reportLabel: 'NWC204 Report PDF ↗',
      demoUrl: 'https://drive.google.com/drive/folders/1VimWoFuWLUwkKzHy1K4hq7xDvWN_jcQB?usp=sharing',
      demoLabel: 'NWC303 Video Demos (Drive) ↗',
      slidesUrl: null,
      slidesLabel: null,
      extraLinks: Object.freeze([
        Object.freeze({
          href: './assets/reports/nwc303-srwe-module10-report.pdf',
          label: 'NWC303 Report PDF ↗',
        }),
        Object.freeze({
          href: 'https://github.com/KH4NHTU0N9/FU_NWC202-PROJECT-HOTEL-NETWORK-SYSTEM-DESIGN/blob/main/NWC204-IA2002-GROUP1-HOTEL_NETWORKING.pkt',
          label: 'NWC204 Topology (.pkt) ↗',
        }),
      ]),
      cvFormula: {
        context:
          'Engineered segmented multi-branch network infrastructure and 20+ Packet Tracer security labs using Cisco IOS, VLSM, Inter-VLAN L3, RADIUS/TACACS+ & SSH.',
        tools: 'Cisco IOS, Packet Tracer, VLSM, Inter-VLAN L3, DHCP Snooping, RADIUS/TACACS+, SSH',
        result:
          'Deployed 2-site hotel topology (172.16/172.17 VLSM, WAN /30, 8 services incl. AAA-RADIUS & SSH) plus Port Security, DHCP Snooping, BPDU Guard & WPA2-Enterprise WLC.',
      },
      summary:
        'Combined multi-branch enterprise network design with 20+ hands-on Cisco switching, wireless controller, and AAA security labs.',
      highlights: Object.freeze([
        'Allocated VLSM blocks across HQ (Guest /23, Staff /24, Server Farm /27) and Branch over 10.0.0.0/30 WAN, deploying DHCPv4, SLAAC/static IPv6, DNS, HTTP/HTTPS, FTP, Email, NTP, AAA-RADIUS, SSH, and Extended ACL (ISOLATE_GUEST).',
        'Hardened Layer 2 switches in NWC303 labs: dedicated Management/Native/BlackHole VLANs, sticky Port Security, DHCP Snooping trust boundaries, Rapid PVST PortFast & BPDU Guard.',
        'Configured enterprise Wireless LAN Controller (WLC) with WPA2-Enterprise RADIUS authentication plus Syslog, NTP, and local/server-based TACACS+ VTY access.',
      ]),
      mitreTags: Object.freeze(['VLSM', 'Port Security', 'DHCP Snooping', 'BPDU Guard', 'AAA RADIUS', 'WPA2-Ent']),
      evidenceSnippets: Object.freeze([
        'switchport port-security maximum 2 · ip dhcp snooping · spanning-tree bpduguard enable',
        'aaa new-model · radius server + SSHv2 VTY management isolation (VLAN 99)',
      ]),
    }),
    Object.freeze({
      id: 'CASE-05',
      category: 'embedded',
      categoryLabel: 'UAV & IoT Systems',
      featuredOnCv: false,
      title: 'UAV Real-Time Environmental Monitoring & Telemetry Station',
      subtitle: 'FPTU IOT102 Group 03 (91% Contribution) · IEEE Technical Paper & Web GCS',
      timeframe: 'Jul 2026',
      role: 'Project Lead (91% — Hardware, Firmware, System Design, Web GCS)',
      repoUrl: 'https://github.com/KH4NHTU0N9/FU_IOT102_DroneBasedEnvironmentalMonitoring',
      reportUrl: './assets/reports/iot102-uav-final-report.pdf',
      reportLabel: 'IEEE Report PDF ↗',
      demoUrl: 'https://drive.google.com/drive/folders/1CTxvq81KssMVW7cXtG5gPIfYXo1hmW_D?usp=sharing',
      demoLabel: 'Video Demo ↗',
      slidesUrl: 'https://canva.link/r19h4ob92zx0zlx',
      slidesLabel: 'Slides ↗',
      extraLinks: Object.freeze([]),
      cvFormula: {
        context:
          'Hazardous fire/gas leaks require aerial sensing without risking human exposure or allowing IoT telemetry stalls to destabilize the flight controller.',
        tools: 'Realtek BW16 (RTL8720DN), ArduPilot Mamba F405, MQTT, MQ-135, DHT22, JS Web GCS',
        result:
          'Built isolated Dual-Rail 5V/3.3V payload (<150g, ~7.5% thrust) with 5V->2.5V ADC protection and non-blocking millis() firmware with RAM-overflow abort, achieving ~800ms alert latency and stable 45% throttle hover.',
      },
      summary:
        'Hardware-isolated UAV telemetry payload and real-time MQTT Ground Control Station documented in a formal 2-column IEEE technical report.',
      highlights: Object.freeze([
        'Separated Flight Core (4S LiPo, 55A 4-in-1 ESC, Mamba F405 ArduPilot) from IoT Payload via 5V BEC + 3.3V LDO dual-rail isolation and 10kΩ voltage divider ADC protection.',
        'Implemented non-blocking millis() task loop that cancels MQTT packet transmission during link drops to prevent heap overflow while keeping local buzzer/LED alarms active.',
        'Validated across Normal, Fire, Gas Leak, and Dual-Alarm scenarios with ~800 ms sensor-to-GCS alert latency and <150 g payload weight.',
      ]),
      mitreTags: Object.freeze(['IEEE Paper', 'RTL8720DN', 'MQTT', 'Dual-Rail EMI', 'Non-Blocking', '<800ms']),
      evidenceSnippets: Object.freeze([
        'Payload < 150 g (~7.5% static thrust) · Stable hover @ 45% throttle · Alert latency ~800 ms',
        'V_ADC = 5V × R2/(R1+R2) = 2.5V protection for 3.3V-tolerant RTL8720DN ADC pin',
      ]),
    }),
    Object.freeze({
      id: 'CASE-06',
      category: 'embedded',
      categoryLabel: 'AppSec & Edge AI',
      featuredOnCv: false,
      title: 'ShieldURL — Rate-Limited & Validated URL Shortener',
      subtitle: 'Secure Backend Architecture · Redis Rate Limiting, CSPRNG & Automated Tests',
      timeframe: 'Jul 2026',
      role: 'Full-Stack & Security Engineer',
      repoUrl: 'https://github.com/KH4NHTU0N9/TOOL-LINK-SHORTEN-WEBSITE',
      reportUrl: 'https://github.com/KH4NHTU0N9/TOOL-LINK-SHORTEN-WEBSITE/blob/main/README.md',
      reportLabel: 'Architecture Docs ↗',
      demoUrl: 'https://github.com/KH4NHTU0N9/TOOL-LINK-SHORTEN-WEBSITE/blob/main/test_api.js',
      demoLabel: 'API Security Tests ↗',
      slidesUrl: null,
      slidesLabel: null,
      extraLinks: Object.freeze([]),
      cvFormula: {
        context:
          'Public URL shorteners face automated enumeration, open-redirect/XSS payloads, and burst traffic abuse unless enforced at the cache and validation layers.',
        tools: 'Node.js (Express), Redis, MongoDB, React (Vite), Docker Compose, CSPRNG Base62',
        result:
          'Implemented CSPRNG Base62 short-ID generation, strict XSS/injection URL validation, Redis caching (<5ms redirect) + distributed rate limiting, MongoDB TTL expiry, and automated security checks (test_api.js).',
      },
      summary:
        'Hardened full-stack URL shortener built around distributed Redis rate-limiting, cryptographically random identifiers, and strict URL sanitization.',
      highlights: Object.freeze([
        'Replaced predictable sequential IDs with CSPRNG Base62 token generation (`base62.js`) to mitigate link enumeration.',
        'Added strict URL input validation (`validator.js`) blocking XSS/unsafe schemes alongside Redis-backed distributed rate limiting (`security.js`).',
        'Containerized MongoDB + Redis via `docker-compose.yml` with TTL index expiration and automated API security test suite (`test_api.js`).',
      ]),
      mitreTags: Object.freeze(['AppSec', 'Redis Rate Limit', 'CSPRNG', 'XSS Prevention', 'Docker']),
      evidenceSnippets: Object.freeze([
        'backend/src/utils/base62.js + validator.js + config/security.js',
        'Automated abuse & validation verification via test_api.js',
      ]),
    }),
  ]),

  writeups: Object.freeze([
    Object.freeze({
      id: 'WU-01',
      title: 'BitLocker 2 — Extracting VMK from RAM Dump',
      platform: 'CyLab Academy · picoCTF 2025',
      category: 'disk',
      categoryLabel: 'Disk & Memory',
      tools: Object.freeze(['dislocker', 'strings / grep', 'Hex Analysis', 'NTFS Mount']),
      hook: 'Recovered encrypted NTFS access without a recovery passphrase by carving the 32-byte Volume Master Key (VMK) directly out of a volatile memory image.',
      steps: Object.freeze([
        'Inspected bitlocker-2.dd partition encryption metadata using dislocker-metadata to confirm BitLocker FVE structure.',
        'Searched memdump.mem for BitLocker pool/key header signatures (-FVE-FS- / 0x2c00... key entry offset) to locate the active AES-CCM VMK block.',
        'Extracted raw 32-byte VMK into vmk.bin and unlocked the image via `dislocker -V bitlocker-2.dd -K vmk.bin -- /mnt/bitlocker`.',
        'Mounted the resulting dislocker-file as read-only NTFS (`mount -o loop,ro`) to recover flag.txt cleanly.',
      ]),
      takeaway:
        'Demonstrates volatile memory acquisition priority in DFIR: full-disk encryption keys remain recoverable in RAM while volumes are mounted.',
    }),
    Object.freeze({
      id: 'WU-02',
      title: 'BitLocker 1 — Hash Extraction & Password Cracking',
      platform: 'CyLab Academy · picoCTF',
      category: 'disk',
      categoryLabel: 'Disk & Memory',
      tools: Object.freeze(['bitlocker2john', 'John the Ripper', 'dislocker', 'mount']),
      hook: 'Extracted BitLocker authentication hashes from disk image and recovered user passphrase offline before decrypting NTFS volume.',
      steps: Object.freeze([
        'Extracted `$bitlocker$...` hash entries from the raw disk image using `bitlocker2john -i bitlocker-1.dd`.',
        'Targeted user-password hash (`$bitlocker$0$...`) with `john --wordlist=rockyou.txt` to recover the weak passphrase.',
        'Decrypted volume with `dislocker -V bitlocker-1.dd -u<password> -- /mnt/bitlocker` and mounted `/mnt/bitlocker/dislocker-file`.',
        'Verified clean unmount sequence (`umount /mnt/decrypted` -> `umount /mnt/bitlocker`) preserving evidence hygiene.',
      ]),
      takeaway:
        'Highlights offline brute-force risk on weak FVE user passwords and clean loop-mount DFIR cleanup.',
    }),
    Object.freeze({
      id: 'WU-03',
      title: 'Rogue Tower — Cellular IMSI Leak & XOR Exfiltration',
      platform: 'picoCTF 2026',
      category: 'network',
      categoryLabel: 'Network & Logs',
      tools: Object.freeze(['Wireshark', 'CyberChef', 'Known-Plaintext XOR', 'Hex Decode']),
      hook: 'Correlated rogue UDP broadcast beacons with cleartext HTTP User-Agent IMSI leaks and reconstructed multi-packet XOR exfiltration.',
      steps: Object.freeze([
        'Filtered `udp.port == 55000` in Wireshark and hex-decoded payload revealing `UNAUTHORIZED-TEST-NETWORK PLMN=00101 CELLID=94309`.',
        'Filtered `http.user_agent` to identify compromised endpoint (`10.100.0.25`) registering to `CELL:94309` while leaking cleartext `IMSI:310410743419304`.',
        'Filtered `http.request.method == "POST"` across 6 `/upload` chunks (`application/octet-stream`), reassembling Base64 payload (`48` chars -> `34` raw bytes).',
        'Applied Known-Plaintext XOR against expected flag wrapper (`academy{`) to recover repeating key `43419304` (tail of IMSI) in CyberChef and decrypt full data.',
      ]),
      takeaway:
        'Classic SOC correlation workflow: pivot from anomalous UDP discovery traffic -> endpoint identifier -> outbound POST exfiltration stream.',
    }),
    Object.freeze({
      id: 'WU-04',
      title: 'Event-Viewing — Multi-Stage Windows EVTX Investigation',
      platform: 'CyLab Academy · picoCTF',
      category: 'network',
      categoryLabel: 'Network & Logs',
      tools: Object.freeze(['evtx_dump / XML', 'grep', 'Base64', 'Windows Event IDs']),
      hook: 'Reconstructed attacker persistence and forced-shutdown activity across Windows `.evtx` logs using Event IDs 1033, 4657, and 1074.',
      steps: Object.freeze([
        'Converted binary `.evtx` log into searchable XML to enumerate distinct Event IDs and anomalies.',
        'Audited Registry value modification (`Event ID 4657`) spotting suspicious `Immediate Shutdown` entry containing Base64 fragment 2.',
        'Pivoted backwards to application installation (`Event ID 1033`) to identify installer path and recover fragment 1.',
        'Correlated system shutdown (`Event ID 1074`) triggered by the rogue binary to extract fragment 3 and decode the combined payload.',
      ]),
      takeaway:
        'Applies core Windows SOC hunting Event IDs (1033 Software Install, 4657 Registry Change, 1074 Shutdown) to build an attack timeline.',
    }),
    Object.freeze({
      id: 'WU-05',
      title: 'Forensics Git 2 — Interrupted .git/objects Recovery',
      platform: 'CyLab Security Academy',
      category: 'disk',
      categoryLabel: 'Disk & Memory',
      tools: Object.freeze(['mmls', 'fls', 'tsk_recover', 'Python zlib']),
      hook: 'Carved partially deleted `.git/objects` from an unmounted disk image and bulk-decompressed zlib blobs with Python.',
      steps: Object.freeze([
        'Mapped partition layout with `mmls` and located `.git/objects` directory inode via `fls -r -o <offset>`.',
        'Recovered deleted/remaining Git object tree onto host storage using `tsk_recover`.',
        'Wrote a Python script walking `objects/` subdirectories, calling `zlib.decompress()` on every raw object blob and scanning for flag markers.',
      ]),
      takeaway:
        'Demonstrates automating TSK recovery with lightweight Python `zlib` decompression when Git CLI metadata (`HEAD`/index) is destroyed.',
    }),
    Object.freeze({
      id: 'WU-06',
      title: 'Timeline 0 & 1 — MACB Timestamp Anti-Forensics',
      platform: 'CyLab Academy · picoCTF',
      category: 'disk',
      categoryLabel: 'Disk & Memory',
      tools: Object.freeze(['fls -r -m', 'mactime', 'icat', 'grep', 'base64']),
      hook: 'Detected timestomping and hidden `/etc` payload drops using TSK bodyfile generation and `mactime` MACB timeline sorting.',
      steps: Object.freeze([
        'Generated filesystem bodyfile with `fls -r -m "/" partition4.img > bodyfile.txt` and sorted chronologically via `mactime -b`.',
        'Timeline 0: Filtered anomalous 1970s/1980s timestamps (`grep -E "197[0-9]|198[0-9]"`) to isolate timestomped inode `4965` and extract via `icat`.',
        'Timeline 1: Filtered trailing `macb` entries (`tail -n 30`) catching an anomalous 49-byte file `/etc/chat` (inode `32716`) and Base64-decoded its content.',
      ]),
      takeaway:
        'Showcases MACB super-timeline triage to catch both timestomping backdating and recent persistence artifacts in `/etc`.',
    }),
    Object.freeze({
      id: 'WU-07',
      title: 'DISKO 2 / 3 / 4 & Sleuthkit Apprentice — Partition & Inode Triage',
      platform: 'CyLab Academy · picoCTF',
      category: 'disk',
      categoryLabel: 'Disk & Memory',
      tools: Object.freeze(['mmls', 'dd', 'fls', 'icat', 'srch_strings', 'gzip']),
      hook: 'Isolated target partitions, filtered out decoy strings, and recovered deleted compressed files by raw inode extraction.',
      steps: Object.freeze([
        'Used `mmls` to locate exact sector boundaries, carving only the Linux partition via `dd` to eliminate decoy flags from sibling partitions (DISKO 2).',
        'Ran `fls -r` to trace deleted/unlinked entries (`*`) and located `flag.uni.txt` (inode `2371`), `flag.gz` (inode `522628`), and `dont-delete.gz`.',
        'Extracted intact byte streams directly via `icat` without mounting and decompressed via `gunzip` for clean verification.',
      ]),
      takeaway:
        'Builds rock-solid fluency in raw partition slicing and deleted-file recovery using The Sleuth Kit CLI.',
    }),
    Object.freeze({
      id: 'WU-08',
      title: 'Torrent Analyze — BitTorrent DHT info_hash Attribution',
      platform: 'picoCTF 2022',
      category: 'network',
      categoryLabel: 'Network & Logs',
      tools: Object.freeze(['Wireshark', 'BT-DHT Dissector', 'btdig Lookup']),
      hook: 'Identified exfiltrated/downloaded `.iso` artifact inside P2P swarm capture by isolating BT-DHT `get_peers` info_hashes.',
      steps: Object.freeze([
        'Enabled BitTorrent / BT-DHT protocol dissectors inside Wireshark (`Analyze -> Enabled Protocols`).',
        'Filtered `bt-dht.bencoded.string == "get_peers"` to isolate active peer discovery requests.',
        'Extracted dominant 20-byte `info_hash` (`e2467cbf021192c241367b892230dc1e05c0580e`) and attributed the `.iso` filename via public DHT index.',
      ]),
      takeaway:
        'Shows how P2P telemetry metadata exposes transferred payloads even when file contents are distributed across swarm peers.',
    }),
    Object.freeze({
      id: 'WU-09',
      title: 'Wireshark doo dooo do doo... — Noise Suppression & Stream Pivot',
      platform: 'CyLab Academy · picoCTF',
      category: 'network',
      categoryLabel: 'Network & Logs',
      tools: Object.freeze(['Wireshark', 'Display Filters', 'Follow HTTP Stream', 'tr / ROT13']),
      hook: 'Eliminated >90% WS-Management POST noise traffic in one filter to isolate anomalous GET stream and decode ROT13 payload.',
      steps: Object.freeze([
        'Diagnosed flooding `POST /wsman/subscriptions/...` frames as background Windows Remote Management noise.',
        'Applied exclusion filter `http && !(http.request.method == "POST")` narrowing 987 packets down to 2 outlier frames (`823`, `962`).',
        'Followed HTTP stream on Packet `823` and decoded `cvpbPGS{...}` with `tr "A-Za-z" "N-ZA-Mn-za-m"` (ROT13).',
      ]),
      takeaway:
        'Core SOC triage principle: suppress high-volume benign baseline noise first so outlier C2/data flows surface immediately.',
    }),
    Object.freeze({
      id: 'WU-10',
      title: 'Flags Are Stepic & MSB (Ukiyoe) — Image Bit-Plane Steganalysis',
      platform: 'CyLab Academy · picoCTF',
      category: 'steg',
      categoryLabel: 'Steganography & Binary',
      tools: Object.freeze(['pngcheck', 'binwalk', 'Python stepic/PIL', 'StegSolve']),
      hook: 'Verified binwalk false positives via `pngcheck`, overcame `zsteg` stack overflow on 14k-px PNGs, and extracted MSB Bit-7 streams.',
      steps: Object.freeze([
        'Chunk Verification: Validated PNG integrity with `pngcheck` (30 IDAT chunks ending cleanly at `IEND`), disproving binwalk zlib false positives on compressed pixel data.',
        'Stepic Decode: Worked around `zsteg` Ruby stack overflow on the 14,173×10,630 image using Python `PIL` (`MAX_IMAGE_PIXELS = None`) + `stepic.decode()`.',
        'MSB Extraction: Ruled out LSB noise in StegSolve, inspected Bit-7 (MSB) bit planes visually, dumped row-order RGB Bit-7 data (`bit7.bin`), and regex-extracted the payload.',
      ]),
      takeaway:
        'Combines binary chunk validation (`pngcheck`) to avoid false-positive rabbit holes with custom Python extraction when standard CLI tools hit scale limits.',
    }),
    Object.freeze({
      id: 'WU-11',
      title: 'File Polyglot, Corrupted File & Redaction Gone Wrong',
      platform: 'CyLab Academy · picoMini',
      category: 'steg',
      categoryLabel: 'Steganography & Binary',
      tools: Object.freeze(['xxd', 'hexedit', 'tail -c', 'pdftotext', 'exiftool']),
      hook: 'Repaired broken JPEG magic bytes, sliced appended `%PDF-1.4` polyglot containers past PNG IEND, and extracted improperly redacted PDF text.',
      steps: Object.freeze([
        'Corrupted File: Diagnosed mangled header (`5c78`) via `xxd` and patched first bytes to `FF D8` in `hexedit` to restore valid JPEG rendering.',
        'File Polyglot: Detected `%PDF-1.4` embedded at decimal offset 453 past PNG boundary and carved clean PDF via `tail -c +454 flag2of2-final.png > part2.pdf`.',
        'Redaction Gone Wrong: Demonstrated visual black-box overlay vulnerability in PDFs by extracting underlying text stream intact with `pdftotext`.',
      ]),
      takeaway:
        'Practical file-signature forensic instincts and real-world document sanitization awareness (visual redaction vs. stream removal).',
    }),
    Object.freeze({
      id: 'WU-12',
      title: 'Web Auth Triage: Crack the Gate 1 & Old Sessions',
      platform: 'CyLab Security Academy',
      category: 'web',
      categoryLabel: 'Web & Auth',
      tools: Object.freeze(['HTTP Headers', 'HTML Source Audit', 'ROT13', 'Cookie Inspection']),
      hook: 'Inspected client-exposed HTML comments, decoded custom developer override headers, and analyzed weak session cookie mechanics.',
      steps: Object.freeze([
        'Reviewed HTML/JS responses and decoded ROT13-obfuscated developer diagnostic comments revealing a hidden HTTP verification header.',
        'Replayed request with the expected custom authentication header to verify authorization logic behavior.',
        'Analyzed session cookie tokens and expiration/privilege checks in Old Sessions to document why server-side session binding is mandatory.',
      ]),
      takeaway:
        'Highlights common authentication anti-patterns (header-based auth trust, obfuscated comments in production, unvalidated client cookies).',
    }),
  ]),

  nwcLabs: Object.freeze([
    Object.freeze({
      track: '01 // Layer 2/3 Switching & Inter-VLAN Routing',
      count: '6 Labs',
      items: Object.freeze([
        '4.3.8 — Configure Layer 3 Switching & IPv4/IPv6 Inter-VLAN Routing (Lab 1 Graded)',
        '4.2.7 — Router-on-a-Stick Inter-VLAN Routing',
        '3.3.12 — Trunking & VLAN Segmentation Configuration',
        '6.2.4 & 6.4.1 — EtherChannel LACP/PAgP Link Aggregation (Lab 2 Graded)',
        '15.6.1 — IPv4 and IPv6 Static & Default Routing',
        '7.2.10 — DHCPv4 Relay & Multi-Subnet Lease Allocation',
      ]),
    }),
    Object.freeze({
      track: '02 // Switch Security & STP Loop Defense',
      count: '4 Labs',
      items: Object.freeze([
        '11.6.1 — Full Switch Security Hardening: Secure Trunk, BlackHole Unused Ports, Port Security, DHCP Snooping, PortFast & BPDU Guard (Lab 3 Graded)',
        '11.1.10 — Sticky MAC Port Security & Violation Modes',
        '14.8.10 — STP Loop Prevention Investigation',
        '14.9.10 — STP Security (BPDU Guard & Root Guard)',
      ]),
    }),
    Object.freeze({
      track: '03 // Enterprise Wireless & WLC Security',
      count: '4 Labs',
      items: Object.freeze([
        '13.5.1 — End-to-End Enterprise WLAN & Home Wireless Topology (Lab 4 Graded)',
        '13.3.12 — WPA2-Enterprise WLAN with External RADIUS Server on WLC',
        '13.2.7 — Basic WLAN Provisioning & VLAN Mapping on WLC',
        '13.1.10 — Wireless Network & Security Isolation Configuration',
      ]),
    }),
    Object.freeze({
      track: '04 // AAA, Telemetry & Management Hardening',
      count: '6 Labs',
      items: Object.freeze([
        '7.4.9 — Server-Based AAA Authentication with TACACS+ and RADIUS',
        '7.2.6 — Local AAA Authentication for Console & VTY Lines',
        '6.7.12 — Centralized Syslog, NTP Time Sync & SSH Operations',
        '4.4.8 & 1.3.6 — Encrypted Passwords, RSA Keys & SSHv2 Management',
        '1.1.7 & 1.6.2 — Switch & Router Baseline Hardening (Physical Mode)',
        '14.3.5 — Multi-Protocol Router Configuration & Verification Review',
      ]),
    }),
  ]),

  skillGroups: Object.freeze([
    Object.freeze({
      id: 'soc',
      title: 'SOC, DFIR & Log Analysis',
      badge: 'PRIMARY TRACK',
      items: Object.freeze([
        Object.freeze({ name: 'Wireshark & tshark', role: 'PCAP filtering, stream reconstruction, DNS/HTTP beacon metrics' }),
        Object.freeze({ name: 'tcpdump', role: 'Headless Linux packet capture & evidence hashing' }),
        Object.freeze({ name: 'The Sleuth Kit (TSK)', role: 'mmls, fls, icat, mactime MACB timelines & tsk_recover' }),
        Object.freeze({ name: 'Autopsy & dislocker', role: 'Disk artifact triage & BitLocker RAM VMK decryption' }),
        Object.freeze({ name: 'Windows Event Logs', role: '.evtx XML parsing (Event IDs 4657, 1033, 1074)' }),
        Object.freeze({ name: 'Binwalk, ExifTool & CyberChef', role: 'Firmware/polyglot carving, metadata & multi-stage decode' }),
        Object.freeze({ name: 'MITRE ATT&CK & Threat Intel', role: 'Kill Chain, Diamond Model, VirusTotal / AbuseIPDB checks' }),
      ]),
    }),
    Object.freeze({
      id: 'network',
      title: 'Networking & Infrastructure Defense',
      badge: 'CISCO · PACKET TRACER',
      items: Object.freeze([
        Object.freeze({ name: 'VLSM & IPv4/IPv6 Routing', role: 'Multi-branch subnetting, static/default & Inter-VLAN L3' }),
        Object.freeze({ name: 'Switch Security Hardening', role: 'Port Security, DHCP Snooping, BPDU Guard, Secure Trunk' }),
        Object.freeze({ name: 'AAA (RADIUS & TACACS+)', role: 'Centralized device VTY/Console & WPA2-Enterprise auth' }),
        Object.freeze({ name: 'Core Network Telemetry', role: 'Syslog centralization, NTP synchronization, SSHv2' }),
        Object.freeze({ name: 'Core Services & Segmentation', role: 'VLANs, EtherChannel, DHCP, DNS, NAT/ACL' }),
      ]),
    }),
    Object.freeze({
      id: 'os',
      title: 'Operating Systems & Operations',
      badge: 'LINUX · VIRTUALIZATION',
      items: Object.freeze([
        Object.freeze({ name: 'Linux (Ubuntu, Kali, CentOS 10)', role: 'Service hardening, permissions, CLI forensic workflows' }),
        Object.freeze({ name: 'systemd & journalctl', role: 'Timers, auto-healing watchdogs, root-cause log extraction' }),
        Object.freeze({ name: 'Docker & UTM / Tailscale', role: 'Isolated lab VMs, containerized DB/Redis testbeds' }),
        Object.freeze({ name: 'Git & GitHub Actions', role: 'Version control, CI build/test automation, artifact verification' }),
      ]),
    }),
    Object.freeze({
      id: 'dev',
      title: 'Programming & Secure Scripting',
      badge: 'AUTOMATION · AUDIT',
      items: Object.freeze([
        Object.freeze({ name: 'Python', role: 'PCAP/entropy analysis, zlib Git recovery, Flask, FastAPI, concurrent ops' }),
        Object.freeze({ name: 'C / C++ & Embedded C', role: 'Firmware memory-safety audit (CWE remediation, ASan/UBSan)' }),
        Object.freeze({ name: 'GNU Bash', role: 'Linux daemon monitoring, log extraction & batch CLI triage' }),
        Object.freeze({ name: 'SQL & Web Stack', role: 'PostgreSQL, SQLite, TypeScript/JS, Redis rate limiting' }),
      ]),
    }),
  ]),

  credentials: Object.freeze({
    cisco: Object.freeze([
      Object.freeze({
        id: 'cisco-cyberops-associate',
        category: 'cisco',
        badge: 'CISCO · CREDLY',
        title: 'CyberOps Associate',
        issuer: 'Cisco Networking Academy · FPTU HCMC (ID 1fdae995-619a-4c66-bf1e-9c59023d8400)',
        date: 'Nov 14, 2026',
        verifyUrl: 'https://www.credly.com/badges/e4d6dc8c-55d8-4e4a-908f-46d40d48c456',
        imagePath: './assets/certs/cisco-cyberops-associate.webp',
        pdfPath: './assets/certs/cisco-cyberops-associate.pdf',
      }),
      Object.freeze({
        id: 'cisco-ccna-srwe',
        category: 'cisco',
        badge: 'CISCO · CREDLY',
        title: 'CCNA: Switching, Routing, and Wireless Essentials',
        issuer: 'Cisco Networking Academy · FPTU HCMC (ID 2302958c-6600-4155-b151-613ef2f666d4)',
        date: 'Nov 10, 2026',
        verifyUrl: 'https://www.credly.com/badges/2fd515a7-8320-4faa-aa60-c281b2bda95d',
        imagePath: './assets/certs/cisco-ccna-srwe.webp',
        pdfPath: './assets/certs/cisco-ccna-srwe.pdf',
      }),
      Object.freeze({
        id: 'cisco-ccna-itn',
        category: 'cisco',
        badge: 'CISCO · CREDLY',
        title: 'CCNA: Introduction to Networks',
        issuer: 'Cisco Networking Academy · FPTU HCMC (ID d0fbd4d6-1c05-49a7-9ae7-5292bc8838b1)',
        date: 'Jul 25, 2026',
        verifyUrl: 'https://www.credly.com/badges/2d45d3b6-7b75-4d9f-a305-63751066d464',
        imagePath: './assets/certs/cisco-ccna-itn.webp',
        pdfPath: './assets/certs/cisco-ccna-itn.pdf',
      }),
    ]),
    honors: Object.freeze([
      Object.freeze({
        id: 'fptu-honorable-summer-2026',
        category: 'honor',
        badge: 'FPTU MERIT',
        title: 'Honorable Student of Trimester — Summer 2026',
        issuer: 'FPT University (Decision No. 1394/QĐ-ĐHFPT · Ref GK2651773)',
        date: 'Oct 2026',
        imagePath: './assets/certs/fptu-honorable-summer-2026.webp',
        pdfPath: './assets/certs/fptu-honorable-summer-2026.pdf',
        verifyUrl: null,
      }),
      Object.freeze({
        id: 'fptu-honorable-spring-2026',
        category: 'honor',
        badge: 'FPTU MERIT',
        title: 'Honorable Student of Trimester — Spring 2026',
        issuer: 'FPT University (Decision No. 786/QĐ-ĐHFPT · Ref GK2635932)',
        date: 'Jun 2026',
        imagePath: './assets/certs/fptu-honorable-spring-2026.webp',
        pdfPath: './assets/certs/fptu-honorable-spring-2026.pdf',
        verifyUrl: null,
      }),
    ]),
    coursera: Object.freeze([
      Object.freeze({
        id: 'coursera-dsa-specialization-ucsd',
        category: 'coursera',
        badge: 'SPECIALIZATION · 6 COURSES',
        title: 'Data Structures and Algorithms Specialization (6 Courses)',
        issuer: 'UC San Diego · Coursera',
        date: 'Oct 31, 2026',
        verifyUrl: 'https://coursera.org/verify/specialization/B7BL6Y586BT8',
        imagePath: './assets/certs/coursera-dsa-specialization-ucsd.webp',
        pdfPath: './assets/certs/coursera-dsa-specialization-ucsd.pdf',
      }),
      Object.freeze({
        id: 'coursera-genai-security-edureka',
        category: 'coursera',
        badge: 'SECURITY CERT',
        title: 'Generative AI for Security Fundamentals',
        issuer: 'Edureka · Coursera',
        date: 'Jun 28, 2026',
        verifyUrl: 'https://coursera.org/verify/OQD67CE64KM4',
        imagePath: './assets/certs/coursera-genai-security-edureka.webp',
        pdfPath: './assets/certs/coursera-genai-security-edureka.pdf',
      }),
      Object.freeze({
        id: 'coursera-concurrent-python-packt',
        category: 'coursera',
        badge: 'PYTHON CERT',
        title: 'Concurrent and Parallel Programming in Python',
        issuer: 'Packt · Coursera',
        date: 'Jun 18, 2026',
        verifyUrl: 'https://coursera.org/verify/8YAU5HB0NLP5',
        imagePath: './assets/certs/coursera-concurrent-python-packt.webp',
        pdfPath: './assets/certs/coursera-concurrent-python-packt.pdf',
      }),
      Object.freeze({
        id: 'coursera-oop-gui-python-asu',
        category: 'coursera',
        badge: 'PYTHON CERT',
        title: 'Object-Oriented Programming and GUI with Python',
        issuer: 'Arizona State University · Coursera',
        date: 'Jun 18, 2026',
        verifyUrl: 'https://coursera.org/verify/GNYZ8G3WMJ6H',
        imagePath: './assets/certs/coursera-oop-gui-python-asu.webp',
        pdfPath: './assets/certs/coursera-oop-gui-python-asu.pdf',
      }),
    ]),
    languageAndOffice: Object.freeze([
      Object.freeze({
        title: 'TOEFL ITP — Score 517',
        issuer: 'ETS Institutional Testing Program',
        date: '2023',
      }),
      Object.freeze({
        title: 'Microsoft Office Specialist (MOS) — Word, Excel, PowerPoint',
        issuer: 'Microsoft / Certiport (3 Certifications)',
        date: 'Verified',
      }),
    ]),
    activities: Object.freeze([
      Object.freeze({
        title: 'CyLab Security Academy (picoCTF)',
        role: '88 Challenges Solved (43 Easy · 44 Medium · 1 Hard) · 9 Learning Paths Completed',
        date: 'Sep 2026 – Present',
        url: 'https://learn.cylabacademy.org/users/kh4nhtu0n9',
        cert: null,
      }),
      Object.freeze({
        title: 'FIA Club (FPT Information Assurance)',
        role: 'Member · Certificate of Participation in "Amazing Search Skills" (OSINT/Search)',
        date: 'Oct 2026',
        url: null,
        cert: Object.freeze({
          id: 'fia-amazing-search-skills-2026',
          category: 'honor',
          badge: 'CLUB CERT',
          title: 'FIA Amazing Search Skills — Certificate of Participation',
          issuer: 'FIA Club · FPT University HCMC',
          date: 'Oct 25, 2026',
          imagePath: './assets/certs/fia-amazing-search-skills-2026.webp',
          pdfPath: null,
          verifyUrl: null,
        }),
      }),
      Object.freeze({
        title: 'F-Code Club (FPTU HCMC)',
        role: 'Member · Security & Software Engineering Study Track',
        date: '2025 – Present',
        url: null,
        cert: null,
      }),
      Object.freeze({
        title: 'FPTU Student Scientific Research (Summer 2026)',
        role: 'Co-author, Team Ad Astra — "ChatGPT in Academic Writing: Exploring Acceptance and Perceptions among Vietnamese EFL Students at FPT University"',
        date: 'Summer 2026',
        url: null,
        cert: null,
      }),
    ]),
  }),

  cvSkillsRows: Object.freeze([
    Object.freeze({
      label: 'Security, DFIR & Monitoring',
      value:
        'Wireshark, tshark, tcpdump, The Sleuth Kit (mmls/fls/icat/mactime), Autopsy, dislocker, Windows Event Logs (.evtx), Binwalk, ExifTool, CyberChef, MITRE ATT&CK, VirusTotal',
    }),
    Object.freeze({
      label: 'Networking & Systems',
      value:
        'TCP/IP, VLSM, Inter-VLAN L3 Switching, EtherChannel, Switch Security (Port Security, DHCP Snooping, BPDU Guard), AAA (RADIUS/TACACS+), WPA2-Enterprise, SSH, Syslog/NTP, Linux (Ubuntu/Kali/CentOS 10), Docker',
    }),
    Object.freeze({
      label: 'Programming & Scripting',
      value:
        'Python (PCAP/entropy analysis, concurrent tasks, FastAPI, Flask), C / C++ (Embedded C, ASan/UBSan), GNU Bash (systemd), SQL (PostgreSQL, SQLite), TypeScript/JavaScript',
    }),
  ]),
});

/**
 * Returns all visual certificate items extracted from credentials metadata.
 *
 * @param {typeof PORTFOLIO_DATA} [data]
 * @returns {ReadonlyArray<{
 *   id: string,
 *   category: string,
 *   badge: string,
 *   title: string,
 *   issuer: string,
 *   date: string,
 *   imagePath: string,
 *   pdfPath: string | null,
 *   verifyUrl: string | null,
 * }>}
 */
export function getCertificateGalleryItems(data = PORTFOLIO_DATA) {
  const { cisco = [], honors, coursera, activities } = data.credentials;
  const activityCerts = activities.map((act) => act.cert).filter(Boolean);
  return Object.freeze([...cisco, ...honors, ...coursera, ...activityCerts]);
}
