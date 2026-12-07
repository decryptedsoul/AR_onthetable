# Vercel frontend and Render backend

Use Vercel for the existing Vite frontend and Render for FastAPI. Keep PostgreSQL (for example, the existing Neon plan); do not use Render's ephemeral filesystem for SQLite. No cloud deployment has been performed by these local changes.

## Backend on Render

The repository-root [Render Blueprint](../render.yaml) defines a Python web service without provisioning a database. Automatic deployment is off so schema changes can be applied explicitly before release. It uses free compute; cold starts and current plan limits must be considered for a pilot.

Create/import the Blueprint from this repository, or configure an existing Web Service with:

| Setting | Value |
|---|---|
| Root directory | `coconut-grove/backend` |
| Python version | `3.13.17` |
| Build command | `pip install -r requirements.txt` |
| Start command | `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Health check | `/api/ready` |
| `DATABASE_URL` | PostgreSQL runtime URL with required TLS parameters; backend secret only |
| `CORS_ORIGINS` | Exact public Vercel origin, for example `https://your-web.vercel.app` |

Render sets `RENDER=true`; the backend now rejects a missing, malformed or SQLite database URL on Render. Leave `VERCEL` unset on this service. Normal SQLAlchemy pooling remains enabled; size worker/instance counts to the database connection budget. Standard `postgres://` and `postgresql://` URLs are normalized to the installed psycopg 3 driver.

Before first deployment, run the following once from the backend directory in a trusted environment against the intended database. Use the direct PostgreSQL endpoint for migrations/import if the provider distinguishes it from a pooled runtime endpoint. Never paste database credentials into chat or commit them.

```powershell
# Set DATABASE_URL securely for this shell to the intended PostgreSQL database.
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.import_menu
.\.venv\Scripts\python.exe -m alembic check
```

Use an isolated staging database first. The importer preserves existing sourced edits but hides the known legacy sample dishes; review that intended effect before running against an existing production catalog. Do not run migrations or imports inside every API startup or build. A free service cannot use Render's paid pre-deploy command; run these explicit release steps externally before deployment. On an appropriate paid plan, migrations can instead run once in a pre-deploy command with the same staging/release discipline.

After schema preparation, deploy the API and check `/api/health`, `/api/ready` and `/api/v1/restaurants/coconut-grove/menu?limit=1`. Health proves process liveness; readiness checks schema access, not that a restaurant catalog has been imported. Verify menu data separately.

## Frontend on Vercel

| Setting | Value |
|---|---|
| Root directory | `coconut-grove/frontend` |
| Framework | Vite |
| Build command | `npm run build` |
| Output | `dist` |
| `VITE_API_BASE_URL` | Actual public Render API origin, such as `https://your-api.onrender.com`, without `/api` |
| `VITE_RESTAURANT_ID` | `coconut-grove` |

Keep the existing [Vercel routing configuration](./frontend/vercel.json): `/menu` and `/preview` refresh into the frontend, while assets are served normally. Vite variables are public build-time values; changing the API URL requires a new frontend build/deployment. Never put database credentials in Vite variables. The older [Vercel and Neon guide](./DEPLOYMENT_VERCEL_NEON.md) describes the alternative where the API also runs on Vercel, not this topology.

After Vercel assigns its URL, set that exact origin in Render's `CORS_ORIGINS` and redeploy the API. Multiple exact origins can be comma-separated. Preview deployment URLs are not automatically allowed; use an explicitly configured stable staging frontend/API pair. CORS is not authentication.

## Release checks

- Refresh `/`, `/menu` and `/preview` on the Vercel URL; verify search, pagination, favorites and dish details.
- Confirm menu requests reach Render rather than localhost or a retired Vercel API project.
- From the Vercel origin, confirm API responses contain the matching `Access-Control-Allow-Origin`; an unlisted origin must not receive that header.
- Verify models/images load from the frontend, and API errors show a useful retry state. Test a cold Render instance separately from warm responses.
- Check Render deploy/runtime logs and Vercel build logs. Keep database secrets out of logs.
- Test physical-phone AR over HTTPS separately; successful deployment does not validate restaurant models or serving scale.

## Local test environment repair

The original local virtual environment referenced a Python installation on another machine. Recreate it with an available Python interpreter rather than editing its configuration by hand:

```powershell
# From backend; replace the interpreter path if your Python lives elsewhere.
& 'D:/FYP workings/.tools/Python313/python.exe' -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe -m alembic check
```

The interpreter path above is specific to this workstation. The virtual environment remains ignored. On 7 December 2026, the repaired environment ran the original 16 backend tests successfully and Alembic found no schema changes; the Render guard adds a regression test. Real PostgreSQL connectivity and hosted logs still require the intended deployment URLs and authenticated dashboard access.

## Official references

- [Render FastAPI deployment](https://render.com/docs/deploy-fastapi)
- [Render Blueprint configuration](https://render.com/docs/blueprint-spec)
- [Render Python version selection](https://render.com/docs/python-version)
- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
