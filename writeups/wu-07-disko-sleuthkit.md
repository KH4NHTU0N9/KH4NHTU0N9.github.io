# WU-07 — DISKO 2 / 3 / 4 & Sleuthkit Apprentice — Partition & Inode Triage

- **Platform:** CyLab Academy · picoCTF
- **Category:** Disk & Memory
- **Tools Used:** mmls, dd, fls, icat, srch_strings, gzip

## Summary
Isolated target partitions, filtered out decoy strings, and recovered deleted compressed files by raw inode extraction.

## Investigation Steps & Methodology
1. Used `mmls` to locate exact sector boundaries, carving only the Linux partition via `dd` to eliminate decoy flags from sibling partitions (DISKO 2).
2. Ran `fls -r` to trace deleted/unlinked entries (`*`) and located `flag.uni.txt` (inode `2371`), `flag.gz` (inode `522628`), and `dont-delete.gz`.
3. Extracted intact byte streams directly via `icat` without mounting and decompressed via `gunzip` for clean verification.

## Key SOC / DFIR Takeaway
Builds rock-solid fluency in raw partition slicing and deleted-file recovery using The Sleuth Kit CLI.
