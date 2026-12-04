# KH4NHTU0N9.github.io — SOC Analyst Portfolio & 1-Page A4 CV

Personal Information Security & SOC Analyst portfolio (`https://kh4nhtu0n9.github.io/`) for **Tran Khanh Tuong** (`@KH4NHTU0N9`, FPT University Ho Chi Minh City), built with zero external runtime dependencies using modular ES Modules, pure semantic HTML, and print-ready CSS.

## Key Features

- **Minimalist Single-Column SOC Portfolio (`index.html`):**
  - **Clean Academic Layout (`al-folio` inspired):** Centered `840px` reading column (`#1c1c1d` dark default + `#ffffff` light mode toggle, Roboto + Roboto Slab typography) with thin top reading progress bar and 4-link scroll-spy navigation (`About`, `Projects`, `Write-ups`, `Skills & Certs`), plus `⌘K` search.
  - **Bio, Milestones & Publication-Style Archive:** Narrative About section with monospace summary sidebar, borderless `milestones` table, filterable `selected projects & labs` list, searchable `ctf & forensics write-ups`, expandable NWC303 lab tracks, and compact WebP certificate gallery.
  - **WebP Certificate Gallery (`assets/certs/`) & Modals:** Filterable `All (10)` / `Cisco / Credly (3)` / `Coursera (4)` / `FPTU Honors & Club (3)` certificate previews (`CyberOps Associate`, `2× CCNA`, `4× Coursera`, `2× Honorable Student`, `FIA`) in WebP format with lightbox preview, Credly/Coursera verify links, and original PDF downloads.
- **Standalone & Modal 1-Page A4 CV (`cv.html`):**
  - Rendered from the same single source of truth (`src/data/portfolioData.js` + `src/ui/cvView.js`).
  - Formatted specifically for `@page { size: A4 portrait }` print-to-PDF export on **one clean A4 page** with ATS-friendly typography.
- **Reusable Portfolio Templates (`templates/`):**
  - `templates/ctf-writeup-template.md`
  - `templates/homelab-case-study-template.md`
  - `templates/repo-readme-template.md`

## Adding Your LinkedIn URL Later

In `src/data/portfolioData.js`, locate `profile.links.linkedin` and paste your full HTTPS LinkedIn profile URL (`https://www.linkedin.com/in/<your-slug>/`). Both `index.html` and `cv.html` automatically render the LinkedIn link once a valid `https://` URL is set.

## Local Preview & Verification

```bash
# Run automated data, URL-safety, and HTML checks
node --test tests/*.test.mjs

# Preview locally
python3 -m http.server 8080
```

## Repository Archive

- `case-studies/`: Detailed Markdown case studies (`IAO202`, `OSG203`, `RTL8720DN`, `NWC204`, `IOT102`, `ShieldURL`).
- `writeups/`: 12 structured DFIR, Network, Steganography, and Web CTF write-ups (`WU-01`..`WU-12`).
- `labs/`: [NWC303 Cisco Packet Tracer Lab Matrix](labs/nwc303-network-security-labs.md).
- `assets/certs/`: Verified Cisco Networking Academy (`CyberOps Associate`, `2× CCNA`), FPTU Honorable Student merit certificates, Coursera certificates (PDF + WebP previews), and FIA Club participation certificate.
- `assets/reports/`: Attached PDF project reports (`IAO202` DNS Tunneling/HTTP C2 Final Report, `OSG203` Topic 12 AI Service Monitor Report, `RTL8720DN` Security & Firmware Audit PDF, `NWC204` Hotel Networking Report, `NWC303` SRWE Module 10 Group 6 Switch Security Report, `IOT102` IEEE UAV Environmental Monitoring Report).
