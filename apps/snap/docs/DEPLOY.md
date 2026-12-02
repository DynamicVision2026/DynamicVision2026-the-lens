# Deploy つまずきマップ (lens-snap) to Cloud Run (tsumazuki.beyondculture.ai)

Lens Snap runs as its own Cloud Run service, **lens-snap**, in the 視点レンズ GCP project. It shares
nothing with lens-web (lens.beyondculture.ai) except the project and the domain name.

## What the service needs

| Piece | How deploy.sh sets it | Why |
|---|---|---|
| Image | Cloud Build, `apps/snap/Dockerfile`, repo root as context, workspace lockfile | Reproducible install of @lens/snap only |
| `ANTHROPIC_API_KEY` | Secret Manager `anthropic-api-key` (optional; added with `--set-key`) | Without it the practice (mock) reader runs |
| `PILOT_CODE` | Secret Manager `lens-snap-pilot-code` (generated once) | Used only when `INVITE_ONLY=1` (invite-only test). The app is open to everyone by default |
| `ADMIN_KEY` | optional | Dashboard `/admin` key; unset → generated once into the bucket: `gcloud storage cat gs://shiten-lens-511712-lens-snap-waitlist/plans/admin-key` |
| `READER_MODEL` | `claude-haiku-5-5` (≈¥0.2 per photo) | `READER_MODEL=claude-sonnet-5-5 bash apps/snap/deploy.sh …` switches to Sonnet (≈¥3 per photo) |
| `READ_PER_IP_HOUR`, `READ_DAILY_CAP` | 20, 3000 | Caps the AI bill; at ≈¥0.2 per photo (Haiku), 3,000/day ≈ ¥600/day at most. The auto-deploy also sets 3000 |
| `WAITLIST_DIR` | `/data/waitlist` on bucket `<project>-lens-snap-waitlist` (Cloud Storage FUSE volume, uid 1000) | One small file per signup; survives restarts |
| `--max-instances 1` | set | Rate limits are counted in memory |

## Deploy (Google Cloud Shell)

1. Open <https://console.cloud.google.com/>, pick the 視点レンズ project, click the Cloud Shell icon (top right, `>_`).
2. In Cloud Shell:
   ```sh
   git clone https://github.com/DynamicVision2026/DynamicVision2026-the-lens.git && cd DynamicVision2026-the-lens
   bash apps/snap/deploy.sh <lens-project-id>             # first time, without the key
   bash apps/snap/deploy.sh <lens-project-id> --set-key   # when the key is ready (asks for it, hidden)
   ```
   Later releases: `git pull && bash apps/snap/deploy.sh <lens-project-id>`.
3. The script prints the service URL, `/api/health`, and the pilot code.

## Auto-deploy (on by default after a one-time setup)

Every change merged into `main` that touches `apps/snap` (or the lockfile) is deployed by GitHub Actions
(`.github/workflows/deploy-snap.yml`) — only after the CI checks pass. Nothing to run in Cloud Shell.

- One-time setup (Cloud Shell, repo root): `git pull && bash apps/snap/setup-autodeploy.sh <lens-project-id>`.
  No keys: GitHub signs in with Workload Identity Federation, accepted only from this repo's `main`.
  The deployer account can build and deploy lens-snap; it cannot read secrets or the waitlist.
- Only the image changes. Secrets, env vars, volumes and limits stay as `deploy.sh` set them; run
  `deploy.sh` by hand only to change those (or to add the API key with `--set-key`).
- The live commit is in `/api/health` (`"commit": "…"`). Changes outside apps/snap are skipped.
- If the new revision fails its health check, traffic goes back to the previous revision and the run is red.
- Manual run: GitHub → Actions → "Deploy Lens Snap" → Run workflow.
- Turned on 19 Oct 2026 (first auto-deployed commit: the one that added this line).

## Before every hand-off: the walkthrough

Every tab and button, tapped in order on iPad landscape, iPad portrait and iPhone (PASS/FAIL per step,
screenshots, JS errors, sideways scrolling):

```sh
pnpm --filter @lens/snap build
cd apps/snap && PORT=8096 INVITE_ONLY=1 PILOT_CODE=kumo42 MOCK_FALLBACK=zukei5 WAITLIST_DIR=/tmp/wl4 node dist-server/index.js &
python3 scripts/walkthrough.py http://localhost:8096 <sheet-photo.jpg> /tmp/walk
```

## Domain: tsumazuki.beyondculture.ai (once)

```sh
gcloud beta run domain-mappings create --service lens-snap --domain tsumazuki.beyondculture.ai \
  --region asia-northeast1 --project <lens-project-id>
```

At the DNS provider for beyondculture.ai add one record: `CNAME tsumazuki → ghs.googlehosted.com.` On Cloudflare,
set it to **DNS only** (grey cloud) so Google can issue the certificate (15–60 min).

## Check

```sh
curl -s https://tsumazuki.beyondculture.ai/api/health        # {"ok":true,"reader":"claude:claude-haiku-5-5","pilotGate":true}
```
Open `/`, `/?h=c`, `/privacy`; sign up once with a test address; then confirm a file appeared in the
bucket (`gcloud storage ls gs://<project>-lens-snap-waitlist/waitlist/`).

## Waitlist export

```sh
gcloud storage cp -r gs://<project>-lens-snap-waitlist/waitlist ./wl
node apps/snap/scripts/waitlist-export.mjs ./wl > waitlist.csv
```

## Rollback

```sh
gcloud run revisions list --service lens-snap --region asia-northeast1 --project <lens-project-id>
gcloud run services update-traffic lens-snap --to-revisions <REVISION>=100 --region asia-northeast1 --project <lens-project-id>
```
