# JanSeva AI — Citizen Portal (standalone deployment package)

This is a separate copy of the JanSeva citizen application. It contains **no admin portal** and does not overwrite your existing project. It keeps the React/Vite citizen UI and FastAPI backend architecture.

## Included citizen functionality

- Citizen registration, OTP verification, login, profile and password/PIN controls
- Complaint submission and citizen-specific complaint list
- GPS capture and reverse-geocoded address lookup
- Nearby public complaints with 100 m, 500 m, 1 km and 5 km radius filters
- “I'm facing this too” support with server-side duplicate protection
- Dashboard summary from the database
- Complaint submission timeline/audit event history
- Citizen notifications and read/unread state
- AI assistant endpoint (requires a server-side Gemini key)
- Browser speech input and text-to-speech where supported by the browser
- Configurable official government portal directory (external links only)
- Existing multilingual UI and JanSeva branding

## Local setup (Windows PowerShell)

### 1. Backend — terminal 1

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and set a unique `JWT_SECRET` (at least 32 random characters). Keep `APP_ENV=development` and `DEV_RETURN_OTP=true` only for local testing. The local SQLite database is created in the backend working directory. Development OTP is printed in the backend terminal and returned by the API only when `DEV_RETURN_OTP=true`.

Start the API from the `backend` directory:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation: http://127.0.0.1:8000/docs

### 2. Frontend — terminal 2

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_URL=http://127.0.0.1:8000` in `frontend/.env` for local development. Open the Vite URL printed in the terminal.

## Production deployment

### Backend (Render)

Create a Web Service from this package and set its **Root Directory** to `backend`.

- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Python: 3.11 or 3.12

Set these environment variables in Render:

```text
APP_ENV=production
DATABASE_URL=<managed PostgreSQL connection string>
JWT_SECRET=<unique random secret, 32+ characters>
DEV_RETURN_OTP=false
AWS_SNS_ENABLED=true
AWS_REGION=ap-south-1
CORS_ORIGINS=https://YOUR-AMPLIFY-DOMAIN
GEMINI_API_KEY=<optional server-side Gemini key>
UPLOAD_DIR=uploads
```

Use a managed PostgreSQL database for production. The API normalizes Render-style `postgres://` URLs to the psycopg SQLAlchemy driver. Do not rely on SQLite on ephemeral hosting storage. Back up the database before schema changes and configure regular database backups.

**OTP:** Production registration intentionally fails unless AWS SNS OTP delivery is configured. Attach an appropriately scoped AWS IAM role/credentials to the service, configure SNS permissions and verify the destination phone-number/SMS configuration. The development OTP mode is not suitable for production. The current OTP challenge is stored in the database; verify your SNS account's SMS registration and delivery rules before launch.

**Evidence uploads:** This package currently stores evidence in the backend's `uploads/` directory. That is suitable for local testing only. For durable production evidence, mount a persistent disk or configure object storage (for example S3) and test backup, access control and retention before public launch. A local directory on an ephemeral service can be lost on redeploy.

### Frontend (AWS Amplify)

- App root / build directory: `frontend`
- Build command: `npm ci && npm run build`
- Artifact directory: `dist`
- Environment variable: `VITE_API_URL=https://YOUR-BACKEND.onrender.com`

Set `CORS_ORIGINS` on the backend to the exact HTTPS Amplify domain (no trailing slash). Do not put Gemini, JWT, AWS, database, or SMS secrets in frontend variables.

## What is and is not connected

- Complaint submission, citizen-owned complaint retrieval, dashboard totals, support records, submission audit events and notifications use the configured SQL database.
- Nearby complaints are limited to open reports with stored coordinates. Citizen identity and phone/email are not returned by the nearby endpoint.
- The timeline currently records the submission event and citizen feedback event. There is deliberately no fake department/officer/status progression. Because this is a citizen-only package with no admin portal, later department assignment, inspections, action and resolution require a real department integration or an authorized staff system/API.
- Government-service cards open external official portals. JanSeva does not submit Aadhaar, certificate, scholarship, healthcare or other government applications on those portals.
- AI replies require `GEMINI_API_KEY`. Without it, the AI endpoint reports a configuration issue rather than pretending to be connected.
- Browser speech recognition and speech synthesis depend on the user's browser/device and language support; this is not guaranteed on every device.
- This is a citizen-service software project, not an official Government of Karnataka portal. Do not represent it as an official government system without authorization.

## Before public launch

1. Configure managed PostgreSQL and verify backups/restore.
2. Configure and test production SMS OTP delivery.
3. Configure durable evidence storage and access controls.
4. Set production CORS, JWT and optional Gemini secrets.
5. Run frontend build and backend API tests in the deployment environment.
6. Obtain authorization and API documentation for any direct government-department integration.
7. Complete security, privacy, accessibility and load testing with non-production test data.

No cloud resource is created, no deployment is performed and no paid service is enabled by this package.

## Password recovery and AI setup (updated)

- Local development: set `APP_ENV=development`, `DEV_RETURN_OTP=true`, and `GEMINI_API_KEY` in `backend/.env`.
- Set `GEMINI_MODEL=gemini-3.8-flash` or another model explicitly enabled for your Gemini API key.
- Forgot-password OTP is returned in the API response only in development when `DEV_RETURN_OTP=true`. Do not enable this in production.
- Production registration and password-recovery OTP require `AWS_SNS_ENABLED=true`, a valid `AWS_REGION`, and AWS credentials supplied through an IAM role or secure environment configuration. Never commit credentials.
- Use HTTPS and a production-grade database in deployment. Do not expose the development OTP in production.
