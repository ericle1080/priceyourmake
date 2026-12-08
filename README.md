# priceyourmake

Source and deploy staging for https://priceyourmake.com (Cloudflare Pages).

Layout: the site files live at the repo root. Binary files (JPEG, PNG) are
stored as base64 text with a .b64 suffix because the upload tooling only
carries UTF-8 text. build.py assembles the real site into ./site at deploy
time (text copied, .b64 decoded).

Cloudflare Pages Git connection settings:
- Production branch: main
- Build command: python3 build.py
- Build output directory: site
- Root directory: (repo root)

pym-manifest.json maps each site path to the Cloudflare Pages asset hash
used by the API deploy route; it is not part of the served site.

Pipeline check: content-identical push to trigger the Pages build, 08/12/2026.
