# Teach It Back — scheduled submission runbook (ConstructEd 2026)

Executed by the scheduled automation on **28 Dec 2026, 10:00 IST**. Deadline is **29 Dec 2026, 11:15 AM IST**.

The user pre-approved this run in advance on 25 Dec 2026 ("schedule this project too ... do it at that time without my yes, let the repo and all stay private for now tho"). Until this run fires, the repo stays private, Pages stays off, and the Devpost project stays a draft.

## 0. Read first

- `D:\OpenCode\HACKATHONS\STATE.md` (ConstructEd section)
- `D:\OpenCode\HACKATHONS\constructed-ed\docs\devpost-submission.md` (write-up + links)

## 1. Pre-flight (in `D:\OpenCode\HACKATHONS\constructed-ed`)

```powershell
git status --short          # expect clean, HEAD pushed to origin/main
npm.cmd test                # expect 65 passed, 1 skipped (real-model file)
npm.cmd run build           # expect "✓ built"
python "$env:TEMP\opencode\constructed-ed\secret_scan.py"   # expect clean
python "$env:TEMP\opencode\constructed-ed\pii_scan.py"      # expect scan done
```

If the temp scan scripts are missing, recreate them by copying `%TEMP%\opencode\hackmas\secret_scan.py` and `pii_scan.py` and replacing the hard-coded workdir with `D:\OpenCode\HACKATHONS\constructed-ed`.

Any failure → stop, beep, report. Do not publish or submit.

## 2. Publish repo + live site

```powershell
gh repo edit vedantps-fr/teach-it-back --visibility public --accept-visibility-change-consequences
gh api -X POST repos/vedantps-fr/teach-it-back/pages -f build_type=workflow   # 409 already exists is fine
gh workflow run deploy.yml --repo vedantps-fr/teach-it-back --ref main
gh run list --repo vedantps-fr/teach-it-back --workflow deploy.yml --limit 3
gh run watch <run-id> --repo vedantps-fr/teach-it-back --exit-status
```

- Wait up to ~8 min for the fresh `deploy.yml` run to succeed.
- Verify `https://vedantps-fr.github.io/teach-it-back/` returns HTTP 200 (retry a few times for CDN).
- `gh repo edit vedantps-fr/teach-it-back --homepage "https://vedantps-fr.github.io/teach-it-back/"`
- Optional smoke check in Firefox MCP: page loads, model chip resolves. Never record a video.

## 3. Devpost submission (MCP OAuth helper)

Helper: `%TEMP%\opencode\hackmas\dp_mcp.py` (`call(tool, args)`; refreshes the access token automatically using the stored refresh token, browser UA required).

Existing draft: project_slug `teach-it-back`, id `1609862`, submission `1365429`, URL https://devpost.com/software/teach-it-back, hackathon subdomain `constructed-2026`.

1. `get_submission_requirements({"hackathon_subdomain": "constructed-2026"})` — confirm required fields (25 Dec: `fields: []`).
2. `get_project({"project_slug": "teach-it-back"})` — confirm draft intact; add `update_project` with links `https://github.com/vedantps-fr/teach-it-back` and `https://vedantps-fr.github.io/teach-it-back/` if missing.
3. `submit_project({"project_slug": "teach-it-back", "hackathon_subdomain": "constructed-2026"})` — add `custom_answers` only for required fields; no video (optional for ConstructEd — never invent one).
4. Verify submitted state.

If token refresh fails, or Devpost asks for NEW legal terms, login, CAPTCHA or Cloudflare: stop, beep, tell the user exactly what to do. Never loop or bypass verification. Do not touch Sift / hack-mas or other Devpost projects.

## 4. Finish

Update `D:\OpenCode\HACKATHONS\STATE.md` with submitted timestamp, project URL, live URL, repo public state and confirmation. Beep and send a short summary.
