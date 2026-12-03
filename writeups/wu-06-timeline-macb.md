# WU-06 — Timeline 0 & 1 — MACB Timestamp Anti-Forensics

- **Platform:** CyLab Academy · picoCTF
- **Category:** Disk & Memory
- **Tools Used:** fls -r -m, mactime, icat, grep, base64

## Summary
Detected timestomping and hidden `/etc` payload drops using TSK bodyfile generation and `mactime` MACB timeline sorting.

## Investigation Steps & Methodology
1. Generated filesystem bodyfile with `fls -r -m "/" partition4.img > bodyfile.txt` and sorted chronologically via `mactime -b`.
2. Timeline 0: Filtered anomalous 1970s/1980s timestamps (`grep -E "197[0-9]|198[0-9]"`) to isolate timestomped inode `4965` and extract via `icat`.
3. Timeline 1: Filtered trailing `macb` entries (`tail -n 30`) catching an anomalous 49-byte file `/etc/chat` (inode `32716`) and Base64-decoded its content.

## Key SOC / DFIR Takeaway
Showcases MACB super-timeline triage to catch both timestomping backdating and recent persistence artifacts in `/etc`.
