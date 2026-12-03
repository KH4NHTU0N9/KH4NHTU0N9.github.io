# WU-11 — File Polyglot, Corrupted File & Redaction Gone Wrong

- **Platform:** CyLab Academy · picoMini
- **Category:** Steganography & Binary
- **Tools Used:** xxd, hexedit, tail -c, pdftotext, exiftool

## Summary
Repaired broken JPEG magic bytes, sliced appended `%PDF-1.4` polyglot containers past PNG IEND, and extracted improperly redacted PDF text.

## Investigation Steps & Methodology
1. Corrupted File: Diagnosed mangled header (`5c78`) via `xxd` and patched first bytes to `FF D8` in `hexedit` to restore valid JPEG rendering.
2. File Polyglot: Detected `%PDF-1.4` embedded at decimal offset 453 past PNG boundary and carved clean PDF via `tail -c +454 flag2of2-final.png > part2.pdf`.
3. Redaction Gone Wrong: Demonstrated visual black-box overlay vulnerability in PDFs by extracting underlying text stream intact with `pdftotext`.

## Key SOC / DFIR Takeaway
Practical file-signature forensic instincts and real-world document sanitization awareness (visual redaction vs. stream removal).
