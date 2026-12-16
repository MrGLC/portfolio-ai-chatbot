# VPS deploy checklist

Status 2026-12-02: **not deployed.** The previous VPS is gone and the domain is not decided.

`[x]` = ready in the repo. `[ ]` = missing. Nothing below means "deployed".

## What the config does
- `docker-compose.caddy.yml` adds Caddy, the only container that publishes ports (80, 443 tcp+udp). It gets the Let's Encrypt certificate for `$SITE_DOMAIN` and `www.`, redirects http to https, compresses, and sets HSTS, `X-Content-Type-Options`, `Referrer-Policy` and a CSP (`Caddyfile`).
- Caddy proxies everything to the frontend (nginx, port 80) on the internal `default` network.
- For now only the frontend is deployed. Backend and redis stay down (`--no-deps`); `/api/` does not answer until they join.
- The Traefik/Coolify overlay (`docker-compose.vps.yml`) was removed: that proxy went away with the old VPS. `docker-compose.dev.yml` (staging) still assumes Coolify and cannot be used until it is rewritten.

## Ready in the repo (validated 2026-12-02)
- [x] `SITE_DOMAIN=example.com GIT_COMMIT=$(git rev-parse HEAD) docker compose -f docker-compose.prod.yml -f docker-compose.caddy.yml config` passes; only `caddy` has `ports`.
- [x] `caddy validate` accepts the `Caddyfile` (caddy 2.10.2). Run locally with `SITE_DOMAIN=localhost` in front of a stock nginx: https answers 200 with the four headers and gzip, http answers 308 to https. A real Let's Encrypt certificate was not tested (needs the domain).
- [x] `frontend/nginx.conf` proxies `/api/` to `http://backend:8000`.
- [x] `backend/Dockerfile.prod` installs from the lockfile (`uv sync --frozen --no-dev`; `backend/uv.lock` is tracked).

## Missing before starting
- [ ] A VPS (the old one is gone; never connect to its old IP with keys). Firewall: only 22, 80, 443 (tcp) and 443/udp.
- [ ] Domain: pick it. Then A/AAAA records for the apex and `www.` pointing to the new VPS; Caddy cannot get the certificate before they resolve.
- [ ] Branch decided: `jewel-narrative-session-2` is not merged into `main`. Deploy that branch or merge first.
- [ ] Chatbot variables (GAP, only when the backend joins): `docker-compose.prod.yml` only passes `REDIS_HOST`/`REDIS_PORT` to the backend. `CHATBOT_ENDPOINT` and `CHATBOT_API_KEY` (read in `backend/app/core/config.py`) are NOT passed: add `env_file: .env` (or `environment:` entries) to the backend service and create `.env` on the server (see `.env.example`; never commit it).

## Build (on the laptop, never on the VPS)
`docker login ghcr.io` once (token with `write:packages`), then `scripts/build-image.sh`: builds the frontend image, tags it with the HEAD commit and pushes it to `ghcr.io/mrglc/portfolio-ai-chatbot-frontend` (private by default). It refuses to run with uncommitted changes.

## Start (on the VPS)
`docker login ghcr.io` once (token with `read:packages`), check out the same commit, then `SITE_DOMAIN=<domain> scripts/deploy.sh`: pulls that commit's image, starts frontend + caddy without building, and fails if `https://<domain>/version` is not HEAD.

## Verify
- `scripts/check-version.sh https://<domain>/version` (also the last step of `deploy.sh`).
- The two `-f` files with `ps`; `logs caddy` until the certificate is issued.
- `curl -I https://<domain>` (200, `strict-transport-security`) and `curl -I http://<domain>` (308 to https).
