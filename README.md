# JanSeva AI — Citizen Portal

Standalone citizen-only JanSeva application. This is a separate package; it does not replace or modify your existing project. No admin portal is included.

- Frontend: React 18, Vite, TypeScript
- Backend: FastAPI, SQLAlchemy
- Local database: SQLite
- Production database: PostgreSQL via `DATABASE_URL`

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for local setup, Render/AWS Amplify deployment settings, environment variables and production prerequisites.

**Important:** external government services are official-site links, not direct application APIs. Production OTP and durable production evidence storage require provider configuration. Department-side status changes require an authorized department API or staff workflow.


## Latest citizen portal improvements
- Direct category-specific service views from the home cards.
- Profile and Settings navigation with real current-password verification.
- OTP-based forgot-password flow (development OTP for local testing; configure AWS SNS for production).
- Chatbot progress and error feedback; configure `GEMINI_API_KEY` and `GEMINI_MODEL`.
