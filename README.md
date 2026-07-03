# SwarmOS

SwarmOS is a dashboard and backend interface for monitoring swarm-style system activity. The repository combines a React/Vite frontend with a FastAPI backend for alerts, sources, buyer-style records, chat streaming, health checks, and push-notification support.

The public version is structured as a development prototype. It keeps secrets out of the repository and uses environment variables for local configuration.

## What This Project Shows

- Frontend dashboard structure with multiple operational views
- Backend API routes for health, status, logs, sources, notifications, and chat
- Bearer-token authentication handled through environment configuration
- Push-notification support using VAPID keys
- A clear split between user interface code and backend service code
- Public-safe setup with `.env.example` and ignored private files

## Repository Structure

```text
.
├── src/                 React application source
│   ├── components/      Dashboard cards, feeds, tables, and messages
│   ├── context/         Auth state for local bearer-token use
│   ├── hooks/           API, streaming, and notification hooks
│   └── pages/           Dashboard, alerts, buyers, chat, and sources
├── backend/             FastAPI backend
│   ├── routes/          API route modules
│   ├── auth.py          Bearer-token dependency
│   ├── config.py        Environment-driven configuration
│   └── main.py          API application entry point
├── public/              Static assets and service worker
├── @/components/        Reusable animation and interface components
├── package.json         Frontend scripts and dependencies
└── .env.example         Public-safe configuration template
```

## Technical Approach

The frontend is built around scan-friendly operational pages rather than a single static demo. It uses reusable cards, tables, hooks, and context to keep state and API access separated from page layout.

The backend exposes small route modules so each part of the dashboard can be reasoned about independently. Configuration values such as authentication tokens, notification keys, and service URLs are read from environment variables instead of being committed to source control.

## Local Setup

### Frontend

```powershell
npm install
npm run dev
```

### Backend

```powershell
cd backend
python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

Copy `.env.example` to `.env` for local values. Do not commit `.env`.

## Useful Commands

```powershell
npm run build
```

```powershell
cd backend
python smoke_test.py
```

## Public-Safe Configuration

Private values should stay local:

- `SWARMOS_DASHBOARD_TOKEN`
- VAPID public/private keys
- Backend service URLs
- Local logs or generated output

The repository includes `.env.example` only as a placeholder template.

## Legal and Safety Notes

- [Disclaimer](DISCLAIMER.md): this prototype is not validated for production, safety-critical, or autonomous operations.
- [Privacy Notes](PRIVACY.md): do not publish private logs, tokens, service URLs, or real monitoring data.
- [Security Policy](SECURITY.md): report authentication, route, notification-key, or configuration concerns privately.

## Limitations

- This is a public development version, not a deployed production system.
- The backend requires local environment configuration for authenticated use.
- Push notifications require valid local VAPID configuration.
- Simulation and monitoring behavior depends on the data sources connected during local testing.

## Future Improvements

- Add screenshots or a short local demo recording.
- Add API documentation for each backend route.
- Expand backend tests around authentication and route behavior.
- Add sample source data that is safe to publish.
