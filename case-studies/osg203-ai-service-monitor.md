# CASE-02 — AI Service Monitor v3.0 — Linux Auto-Healing & Log RCA

- **Subtitle:** FU_OSG203 · CentOS 10 Systemd Watchdog & Real-Time Log Triage
- **Track:** Linux & Automation
- **Role:** Systems & Automation Engineer
- **Timeframe:** Jul 2026
- **Repository:** https://github.com/KH4NHTU0N9/FU_OSG203_UsingAIToMonitoringSystemCTL

## Problem Context & Tools
Built automated CentOS 10 daemon recovery & log triage pipeline using GNU Bash, systemd timers, journalctl, Python (Flask), Groq Llama 3.1 & Gmail SMTP.

**Tools & Stack:** CentOS 10, GNU Bash, systemd, journalctl, Python (Flask), Groq Llama 3.1, SMTP

## Technical Execution & Verified Results
- Built lightweight Bash agent scheduled every 5 seconds via systemd timers to monitor daemon health and capture CPU/RAM/Disk metrics.
- Extracted trailing 50 lines of journalctl logs on failure to distinguish SIGKILL/OOM/segfault anomalies from intentional admin systemctl stop events.
- Built live 1-second-refresh Flask dashboard with severity grading (LOW to CRITICAL) and automated Gmail SMTP incident reports.

## Evidence & Detection Commands
```bash
journalctl -u <service> -n 50 --no-pager  # Automated failure context extraction
Thresholds: CPU > 90% · RAM > 85% · Disk > 90% -> Proactive pre-outage alert
```

**Measured Outcome:** Polls every 5s to auto-restart crashed services (httpd, sshd, crond, mariadb, nginx), monitors CPU/RAM/Disk (90/85/90%), classifies crash vs. manual stop, and pushes live alerts.
