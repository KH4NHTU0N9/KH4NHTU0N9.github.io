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

});
