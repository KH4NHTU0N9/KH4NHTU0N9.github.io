# WU-10 — Flags Are Stepic & MSB (Ukiyoe) — Image Bit-Plane Steganalysis

- **Platform:** CyLab Academy · picoCTF
- **Category:** Steganography & Binary
- **Tools Used:** pngcheck, binwalk, Python stepic/PIL, StegSolve

## Summary
Verified binwalk false positives via `pngcheck`, overcame `zsteg` stack overflow on 14k-px PNGs, and extracted MSB Bit-7 streams.

## Investigation Steps & Methodology
1. Chunk Verification: Validated PNG integrity with `pngcheck` (30 IDAT chunks ending cleanly at `IEND`), disproving binwalk zlib false positives on compressed pixel data.
2. Stepic Decode: Worked around `zsteg` Ruby stack overflow on the 14,173×10,630 image using Python `PIL` (`MAX_IMAGE_PIXELS = None`) + `stepic.decode()`.
3. MSB Extraction: Ruled out LSB noise in StegSolve, inspected Bit-7 (MSB) bit planes visually, dumped row-order RGB Bit-7 data (`bit7.bin`), and regex-extracted the payload.

## Key SOC / DFIR Takeaway
Combines binary chunk validation (`pngcheck`) to avoid false-positive rabbit holes with custom Python extraction when standard CLI tools hit scale limits.
