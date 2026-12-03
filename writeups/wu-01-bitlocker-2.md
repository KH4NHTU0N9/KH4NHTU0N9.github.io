# WU-01 — BitLocker 2 — Extracting VMK from RAM Dump

- **Platform:** CyLab Academy · picoCTF 2025
- **Category:** Disk & Memory
- **Tools Used:** dislocker, strings / grep, Hex Analysis, NTFS Mount

## Summary
Recovered encrypted NTFS access without a recovery passphrase by carving the 32-byte Volume Master Key (VMK) directly out of a volatile memory image.

## Investigation Steps & Methodology
1. Inspected bitlocker-2.dd partition encryption metadata using dislocker-metadata to confirm BitLocker FVE structure.
2. Searched memdump.mem for BitLocker pool/key header signatures (-FVE-FS- / 0x2c00... key entry offset) to locate the active AES-CCM VMK block.
3. Extracted raw 32-byte VMK into vmk.bin and unlocked the image via `dislocker -V bitlocker-2.dd -K vmk.bin -- /mnt/bitlocker`.
4. Mounted the resulting dislocker-file as read-only NTFS (`mount -o loop,ro`) to recover flag.txt cleanly.

## Key SOC / DFIR Takeaway
Demonstrates volatile memory acquisition priority in DFIR: full-disk encryption keys remain recoverable in RAM while volumes are mounted.
