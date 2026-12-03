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

  ]),
});
