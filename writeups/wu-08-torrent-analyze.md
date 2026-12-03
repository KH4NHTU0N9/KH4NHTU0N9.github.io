# WU-08 — Torrent Analyze — BitTorrent DHT info_hash Attribution

- **Platform:** picoCTF 2022
- **Category:** Network & Logs
- **Tools Used:** Wireshark, BT-DHT Dissector, btdig Lookup

## Summary
Identified exfiltrated/downloaded `.iso` artifact inside P2P swarm capture by isolating BT-DHT `get_peers` info_hashes.

## Investigation Steps & Methodology
1. Enabled BitTorrent / BT-DHT protocol dissectors inside Wireshark (`Analyze -> Enabled Protocols`).
2. Filtered `bt-dht.bencoded.string == "get_peers"` to isolate active peer discovery requests.
3. Extracted dominant 20-byte `info_hash` (`e2467cbf021192c241367b892230dc1e05c0580e`) and attributed the `.iso` filename via public DHT index.

## Key SOC / DFIR Takeaway
Shows how P2P telemetry metadata exposes transferred payloads even when file contents are distributed across swarm peers.
