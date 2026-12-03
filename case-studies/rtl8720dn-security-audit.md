# CASE-03 — RTL8720DN Wireless Diagnostics Suite & CWE Security Audit

- **Subtitle:** Dual-Band 2.4/5GHz Wi-Fi & BLE Firmware + Memory-Safety Remediation
- **Track:** Embedded & Security Audit
- **Role:** Firmware Architect & Security Auditor
- **Timeframe:** Jul 2026
- **Repository:** https://github.com/KH4NHTU0N9/RLT8720dn-MULTI-ATTACK-TOOLS-FOR-WIFI-AND-BLUETOOTH

## Problem Context & Tools
Audited and modularized dual-band Wi-Fi 2.4/5GHz & BLE firmware for RTL8720DN (~250 KB FreeRTOS heap) using C/C++17, AmebaD SDK, LwIP, ASan & UBSan.

**Tools & Stack:** C / C++17, Realtek AmebaD SDK 3.1.9, FreeRTOS, LwIP, ASan, UBSan

## Technical Execution & Verified Results
- Eliminated stack VLA overflow (CWE-121) using fixed 512 B bounds, enforced 6144 B HTTP request limits (413/400 rejections), and sanitized SSIDs/BLE names via streamed HTML escaping (CWE-79).
- Replaced unsynchronized promiscuous RX callback writes with lock-free staging to eliminate FreeRTOS semaphore deadlocks and use-after-free risks (CWE-362 / CWE-416).
- Verified zero compiler warnings under AmebaD CLI (--warnings all) alongside 4 host C++17 test suites totaling 355 AddressSanitizer/UBSan assertions.

## Evidence & Detection Commands
```bash
SECURITY_AUDIT.md: SEC-01..SEC-12 remediated across HTTP parser, BLE TLV & 802.11 framer
Host verification: 355 C++17 assertions passing under -fsanitize=address,undefined
```

**Measured Outcome:** Resolved 12 defects (SEC-01..SEC-12 across CWE-121, CWE-79, CWE-125, CWE-400, CWE-362) with lock-free staging and verified 355 host C++17 ASan + UBSan assertions.
