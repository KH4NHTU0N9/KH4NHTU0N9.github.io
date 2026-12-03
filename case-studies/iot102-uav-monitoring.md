# CASE-05 — UAV Real-Time Environmental Monitoring & Telemetry Station

- **Subtitle:** FPTU IOT102 Group 03 (91% Contribution) · IEEE Technical Paper & Web GCS
- **Track:** UAV & IoT Systems
- **Role:** Project Lead (91% — Hardware, Firmware, System Design, Web GCS)
- **Timeframe:** Jul 2026
- **Repository:** https://github.com/KH4NHTU0N9/FU_IOT102_DroneBasedEnvironmentalMonitoring

## Problem Context & Tools
Hazardous fire/gas leaks require aerial sensing without risking human exposure or allowing IoT telemetry stalls to destabilize the flight controller.

**Tools & Stack:** Realtek BW16 (RTL8720DN), ArduPilot Mamba F405, MQTT, MQ-135, DHT22, JS Web GCS

## Technical Execution & Verified Results
- Separated Flight Core (4S LiPo, 55A 4-in-1 ESC, Mamba F405 ArduPilot) from IoT Payload via 5V BEC + 3.3V LDO dual-rail isolation and 10kΩ voltage divider ADC protection.
- Implemented non-blocking millis() task loop that cancels MQTT packet transmission during link drops to prevent heap overflow while keeping local buzzer/LED alarms active.
- Validated across Normal, Fire, Gas Leak, and Dual-Alarm scenarios with ~800 ms sensor-to-GCS alert latency and <150 g payload weight.

## Evidence & Detection Commands
```bash
Payload < 150 g (~7.5% static thrust) · Stable hover @ 45% throttle · Alert latency ~800 ms
V_ADC = 5V × R2/(R1+R2) = 2.5V protection for 3.3V-tolerant RTL8720DN ADC pin
```

**Measured Outcome:** Built isolated Dual-Rail 5V/3.3V payload (<150g, ~7.5% thrust) with 5V->2.5V ADC protection and non-blocking millis() firmware with RAM-overflow abort, achieving ~800ms alert latency and stable 45% throttle hover.
