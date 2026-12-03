# WU-04 — Event-Viewing — Multi-Stage Windows EVTX Investigation

- **Platform:** CyLab Academy · picoCTF
- **Category:** Network & Logs
- **Tools Used:** evtx_dump / XML, grep, Base64, Windows Event IDs

## Summary
Reconstructed attacker persistence and forced-shutdown activity across Windows `.evtx` logs using Event IDs 1033, 4657, and 1074.

## Investigation Steps & Methodology
1. Converted binary `.evtx` log into searchable XML to enumerate distinct Event IDs and anomalies.
2. Audited Registry value modification (`Event ID 4657`) spotting suspicious `Immediate Shutdown` entry containing Base64 fragment 2.
3. Pivoted backwards to application installation (`Event ID 1033`) to identify installer path and recover fragment 1.
4. Correlated system shutdown (`Event ID 1074`) triggered by the rogue binary to extract fragment 3 and decode the combined payload.

## Key SOC / DFIR Takeaway
Applies core Windows SOC hunting Event IDs (1033 Software Install, 4657 Registry Change, 1074 Shutdown) to build an attack timeline.
