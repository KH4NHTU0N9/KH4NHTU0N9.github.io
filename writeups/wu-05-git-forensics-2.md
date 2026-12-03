# WU-05 — Forensics Git 2 — Interrupted .git/objects Recovery

- **Platform:** CyLab Security Academy
- **Category:** Disk & Memory
- **Tools Used:** mmls, fls, tsk_recover, Python zlib

## Summary
Carved partially deleted `.git/objects` from an unmounted disk image and bulk-decompressed zlib blobs with Python.

## Investigation Steps & Methodology
1. Mapped partition layout with `mmls` and located `.git/objects` directory inode via `fls -r -o <offset>`.
2. Recovered deleted/remaining Git object tree onto host storage using `tsk_recover`.
3. Wrote a Python script walking `objects/` subdirectories, calling `zlib.decompress()` on every raw object blob and scanning for flag markers.

## Key SOC / DFIR Takeaway
Demonstrates automating TSK recovery with lightweight Python `zlib` decompression when Git CLI metadata (`HEAD`/index) is destroyed.
