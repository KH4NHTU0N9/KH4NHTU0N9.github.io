# WU-02 — BitLocker 1 — Hash Extraction & Password Cracking

- **Platform:** CyLab Academy · picoCTF
- **Category:** Disk & Memory
- **Tools Used:** bitlocker2john, John the Ripper, dislocker, mount

## Summary
Extracted BitLocker authentication hashes from disk image and recovered user passphrase offline before decrypting NTFS volume.

## Investigation Steps & Methodology
1. Extracted `$bitlocker$...` hash entries from the raw disk image using `bitlocker2john -i bitlocker-1.dd`.
2. Targeted user-password hash (`$bitlocker$0$...`) with `john --wordlist=rockyou.txt` to recover the weak passphrase.
3. Decrypted volume with `dislocker -V bitlocker-1.dd -u<password> -- /mnt/bitlocker` and mounted `/mnt/bitlocker/dislocker-file`.
4. Verified clean unmount sequence (`umount /mnt/decrypted` -> `umount /mnt/bitlocker`) preserving evidence hygiene.

## Key SOC / DFIR Takeaway
Highlights offline brute-force risk on weak FVE user passwords and clean loop-mount DFIR cleanup.
