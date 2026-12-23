# E-commerce Store: Docker Deployment and CI/CD Pipeline

## 1. What runs in Docker (3 containers)

```
 Browser
    |  http://server:8080
    v
+-----------+   /api/...    +-----------+   SQL    +-----------+
| frontend  | ------------> | backend   | -------> | db        |
| nginx +   |   (proxy)     | NestJS    |          | Postgres  |
| React     |               | port 3000 |          | + volume  |
+-----------+               +-----------+          +-----------+
 only this one is open to the outside; backend and db are private
```

| Container | Image | Job |
|---|---|---|
| `frontend` | built from `frontend/Dockerfile` | nginx serves the React files and forwards `/api` to the backend |
| `backend` | built from `Dockerfile` | NestJS API. Creates tables and sample products on start |
| `db` | `postgres:16-alpine` (ready-made) | Stores data in the `db_data` volume, so data survives restarts |

**Multi-stage builds:** each Dockerfile has a *build* stage (has all tools) and a small *runtime* stage (only what is needed to run). The final images are small and have no compilers or dev packages.

**Other good practices used:** the backend runs as a non-root user; secrets come from `.env`, never from the image; `.dockerignore` keeps `node_modules` and `.env` out of images; healthchecks make containers start in the right order (db, then backend, then frontend).

## 2. Run it on your computer (Windows cmd)

Install Docker Desktop first, then, inside the project folder:

```
copy .env.example .env
notepad .env                 (change POSTGRES_PASSWORD)
docker compose up -d --build
```
Open **http://localhost:8080**.

Useful commands:
```
docker compose ps            see containers and health
docker compose logs -f backend
docker compose down          stop (data is kept)
docker compose down -v       stop and DELETE the database data
```

## 3. The CI/CD pipeline (`.github/workflows/ci-cd.yml` + `render.yaml`)

**CI** = Continuous Integration: every change is built and tested automatically.
**CD** = Continuous Deployment: a tested change goes live automatically.

```
 push / pull request                      push to main
 +-------+   +--------------------+   +----------------+   +----------------------+
 | build |-->| integration-test   |-->| images         |-->| Render deploys       |
 +-------+   +--------------------+   +----------------+   | (when checks pass)   |
 compile      docker compose up +      build Docker         +----------------------+
 backend and  smoke test the whole     images; on main:      backend (Docker) +
 frontend     store                    push to GHCR          frontend (static site)
```

| Stage | Where | What it does |
|---|---|---|
| **build** | GitHub Actions | `npm ci` + `npm run build` for backend and frontend; checks the compose file |
| **integration-test** | GitHub Actions | Starts the real store with Docker Compose and runs `scripts/smoke-test.sh` |
| **images** | GitHub Actions | Builds both Docker images. On `main`, publishes them to GitHub Container Registry (ghcr.io) tagged `sha-<commit>` and `latest` |
| **deploy** | **Render** | `render.yaml` has `autoDeployTrigger: checksPass`, so Render deploys only after the GitHub checks are green |

## 4. Deploy on Render (step by step)

You need: a GitHub account and a Render account (sign up with GitHub).

**Step 1. Put the project on GitHub** (branch `main`):
```
git init
git add .
git commit -m "ecommerce with docker and ci/cd"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```
Open the **Actions** tab and wait for the green ticks.

**Step 2. Create everything from the blueprint**
1. Render dashboard > **New** > **Blueprint**.
2. Connect your GitHub repository.
3. Render reads `render.yaml` and shows 3 things: `ecommerce-db` (Postgres), `ecommerce-api` (Docker web service), `ecommerce-web` (static site).
4. It asks for `VITE_API_URL`. Type `https://placeholder.onrender.com` for now.
5. Click **Apply**. Wait until `ecommerce-db` and `ecommerce-api` say **Live**.

**Step 3. Connect the frontend to the backend**
1. Open `ecommerce-api` and copy its URL (looks like `https://ecommerce-api-xxxx.onrender.com`).
2. Check it: open `<that url>/api/products`. You should see `401 Unauthorized`. That is correct, because the API needs the token header.
3. Open `ecommerce-web` > **Environment** > change `VITE_API_URL` to the backend URL (no `/api` at the end, no slash at the end) > Save.
4. **Manual Deploy** > **Clear build cache & deploy**. (React reads this value while building, so it must rebuild.)

**Step 4. Open the website.** The `ecommerce-web` URL (`https://ecommerce-web-xxxx.onrender.com`) is the link to submit.

**If you prefer to click instead of using the blueprint:** New > PostgreSQL (Free). New > Web Service > your repo > Runtime **Docker** > add env `DATABASE_URL` (Internal Database URL of the database) and `DB_SSL=false`. New > Static Site > build command `cd frontend && npm install && npm run build`, publish directory `frontend/dist`, env `VITE_API_URL`.

## 5. How a release works
1. Change code, push to `main`.
2. GitHub Actions runs build, integration-test and images.
3. When they are green, Render rebuilds and deploys. If a check is red, Render does **not** deploy.
4. **Rollback:** Render dashboard > your service > **Events** or **Deploys** > pick an older deploy > **Rollback**.

## 6. Important facts about the Render free plan
- **Free web services go to sleep** after 15 minutes without traffic. The next visit can take about a minute to wake. **Open the link once before you show sir.**
- **The free Postgres database expires 30 days after creation.** Fine for a lab. Make a new one if you need it longer.
- Free services have 512 MB memory and an ephemeral disk. Data must be in Postgres (it is).
- Plans change. Check render.com/docs/free for current limits.

## 7. Security notes and known limitations
- Passwords come from Render's environment (the database URL is injected), never from the code. `.env` is in `.gitignore`.
- The app itself uses a **demo login** (`Authorization: Bearer demo-token` plus an `x-user-role` header, from the lab). That is fine for a lab, but a real shop needs real authentication.
- The backend allows requests from any website (CORS is open) because the lab app does not log in with cookies. Restrict it for a real shop.
- No unit tests yet, so the real test stage is the smoke test.
- The Docker Compose files are for running everything on one computer. On Render, the frontend is a static site and calls the backend by its public URL.
