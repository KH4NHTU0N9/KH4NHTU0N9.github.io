# KH4NHTU0N9.github.io — SOC Analyst Portfolio & 1-Page A4 CV

Personal Information Security & SOC Analyst portfolio (`https://kh4nhtu0n9.github.io/`) for **Tran Khanh Tuong** (`@KH4NHTU0N9`, FPT University Ho Chi Minh City), built with zero external runtime dependencies using modular ES Modules, pure semantic HTML, and print-ready CSS.

## Key Features

- **SOC Analyst Portfolio (`index.html`):**
  - **Sidebar + `⌘K` Command Palette:** Persistent collapsible sidebar (`Overview`, `Case Studies`, `CTF Write-ups`, `Network Labs`, `Skills Matrix`, `Certs & Honors`) and keyboard-driven `⌘K` search across the full portfolio and CV.
  - **Overview & Verified Dossier Quick-Jump:** Clean portfolio hero highlighting FPTU Information Assurance (`GPA 8.57`, `88` CyLab solves, `25+` write-ups, `20+` Packet Tracer labs) alongside a 2-column quick-jump dossier grid.
  - **Case Studies (`01`), CTF Write-ups (`02`), NWC303 Labs (`03`), Skills & Credentials (`04`–`05`):** Filterable cards with interactive evidence & walkthrough modals.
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
- `assets/certs/`: Verified FPTU Honorable Student merit certificates, Coursera certificates (PDF + rendered JPG previews), and FIA Club participation certificate.
