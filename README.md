# CART3R Global DNS Studio

A black/red metallic-themed global ISP/ASN explorer and DNS resolver vault.

## Included
- The supplied CART3R emblem image is used as the visual identity asset.
- Country selector generated from ISO alpha-2 country records available in `data/countries.json`.
- Public resolver reference cards with official documentation links.
- Live network metadata search by country via the public PeeringDB API; records show network names and ASNs.
- DoH browser diagnostic using Cloudflare or Google endpoints.
- Persian RTL / English LTR toggle.
- ISP DNS records are kept separate in `data/isp-dns.json`.

## Critical data integrity notes
- PeeringDB network records and ASNs identify networks, but do not prove an ISP's recursive DNS resolver addresses.
- The ISP DNS database is intentionally empty until an official provider source or independently validated evidence is available. Do not populate it with guessed addresses.
- PeeringDB coverage is not a complete list of all retail ISPs in every country; its network records include different network types.
- GitHub Pages is static hosting. It cannot run direct UDP/TCP port 53 tests or private backend code.
- The live diagnostic tests HTTPS DNS-over-HTTPS endpoints only. Its timing is browser round-trip time, not a controlled resolver benchmark.

## Deploy on GitHub Pages
1. Create a public repository named `CART3R-DNS-Studio`.
2. Extract the ZIP and upload the CONTENTS of this folder to the repository root.
3. Ensure `index.html`, `app.js`, `style.css`, `assets/`, and `data/` are at the root.
4. Commit to `main`.
5. Settings -> Pages -> Deploy from a branch -> `main` -> `/(root)` -> Save.
6. Open the published URL shown by GitHub.

## Sources
- PeeringDB API documentation: https://www.peeringdb.com/apidocs/
- RIPEstat Data API documentation: https://stat.ripe.net/docs/data-api/ripestat-data-api
- ISO 3166-1 standard: https://www.iso.org/standard/72482.html
- Cloudflare DNS: https://developers.cloudflare.com/1.1.1.1/
- Google Public DNS: https://developers.google.com/speed/public-dns
- Quad9: https://quad9.net/service/service-addresses-and-features/
- AdGuard DNS: https://adguard-dns.io/kb/general/dns-providers/

## Local testing
Because the application loads JSON with fetch(), serve it over HTTP rather than opening `index.html` directly as a file. For example:
`python -m http.server 8000`

## Global public resolver feed (runtime)
The UI can load `https://public-dns.info/nameservers.json` and filter records by country, showing IP, ASN, organization, reported reliability, DNSSEC flag and checked timestamp. This feed is a public/reachable resolver list, not a clean ISP-only inventory. A record's ASN organization is not proof that the organization offers that resolver to retail subscribers. Keep this distinction visible.
- Public-DNS.info directory: https://public-dns.info/
- JSON feed: https://public-dns.info/nameservers.json
- The directory may change and the browser may be blocked by CORS/network policy; the UI reports fetch failures rather than inventing results.
- PublicDNS.info is a separate directory and claims periodic testing; it is a useful discovery/cross-check source, not a primary proof of ISP ownership: https://publicdns.info/
