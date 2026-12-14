# samaoilkw.com

Static corporate website for Sama Company for Supply Oil Field & Drilling (Kuwait).
Plain HTML/CSS/JS. No build step.

## Deploy on Cloudflare Pages
Workers & Pages → Create → Pages → Connect to Git → pick this repo.
- Framework preset: None
- Build command: (leave empty)
- Build output directory: `/`
Then add custom domain `samaoilkw.com` under the Pages project's Custom domains.

## Edit
- Edit the .html files directly, or edit `tools/gen.py` and run
  `python3 tools/gen.py .` from the repo root to regenerate all pages.
- Agency logos: `assets/agencies/<slug>.png`
