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
      'Information Assurance undergraduate at FPT University (GPA 8.57/10, 2× Honorable Student) targeting a SOC Analyst Intern role. Hands-on experience in PCAP intrusion analysis (tcpdump, tshark, MITRE ATT&CK), disk/memory/log forensics (88 CyLab solves, 25+ write-ups), Linux systemd telemetry, and Cisco switch/AAA hardening.',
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
        requests: '222 queries',
        interval: '2.915s ± 1.677s',
        cv: '0.575',
        signal: '26/222 H > 3.5 · 45/222 rule flags',
        severity: 'amber',
      }),
      Object.freeze({
        channel: 'HTTP C2 Beaconing (beacon.py)',
        protocol: 'TCP / 8080 · GET',
        requests: '56 requests',
        interval: '37.0003s ± 2.9ms',
        cv: '0.000079',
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
      timeframe: 'Oct 2026',
      role: 'Team Lead – Lab Setup & Quantitative Investigation',
      repoUrl: null,
      cvFormula: {
        context:
          'Simulated iodine DNS tunneling & HTTP beaconing across Ubuntu 24.04 VMs (UTM + Tailscale) using tcpdump, tshark, Python, VirusTotal & MITRE ATT&CK.',
        tools: 'tcpdump, Wireshark, tshark, Python, VirusTotal, AbuseIPDB, MITRE ATT&CK',
        result:
          'Quantified 222 DNS NULL queries (CV 0.575; 26 entropy >3.5; 45 flagged) vs. 56 HTTP beacons (37.0003s ± 2.9ms, CV 0.000079); delivered Kill Chain timeline & 4-phase IR playbook.',
      },
      summary:
        'Built a two-node Ubuntu 24.04 attack/victim lab over Tailscale CGNAT and analyzed captured PCAPs to compare timing-based vs. payload-entropy detection rules.',
      highlights: Object.freeze([
        'Configured attacker (100.105.159.28) and victim (100.113.162.55) Ubuntu 24.04 VMs using iodine -r (dns0) and scheduled HTTP beacon.py (TCP/8080, 37s interval).',
        'Quantified beacon periodicity via inter-arrival stats: mean 37.0003s, SD 0.0029s, CV 0.000079 — proving CV < 0.01 detects 56/56 beacons while DNS tunneling (CV 0.575) requires NULL query type and entropy/length filtering.',
        'Verified PCAP integrity with SHA-256 hashes, ran VirusTotal/AbuseIPDB checks (showing reputation blocklists miss CGNAT IPs at 0/91), mapped T1071.004 / T1572 / T1071.001 / T1041, and authored Detect-Contain-Eradicate-Recover steps.',
      ]),
      mitreTags: Object.freeze(['T1071.004', 'T1572', 'T1071.001', 'T1041', 'Kill Chain', 'Diamond Model']),
      evidenceSnippets: Object.freeze([
        'tshark -Y "dns.qry.type == 10"  # Flags 222 NULL queries to group07.iao202.local',
        'CV = std(Δt) / mean(Δt) < 0.01  # Isolates all 56 periodic HTTP beacons (270 B frame)',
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
        'Allocated VLSM blocks across HQ (Guest /23, Staff /24, Server Farm /27) and Branch over 10.0.0.0/30 WAN, deploying DHCPv4/v6, DNS, HTTP/HTTPS, FTP, Email, NTP, AAA-RADIUS, and SSH.',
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

});
