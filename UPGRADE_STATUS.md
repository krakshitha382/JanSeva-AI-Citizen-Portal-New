# JanSeva Citizen Portal — Update Status

This package is a standalone citizen portal. It does not include an admin portal.

## Included in this update
- Category tiles open directly into their matching category view instead of the all-services listing.
- Profile is available in the bottom navigation; Settings and current-password-verified password change are included.
- Added OTP-based forgot-password and reset-password API/UI. Development OTP is shown only when DEV_RETURN_OTP=true. Production requires AWS SNS configuration for SMS delivery.
- Chat UI shows pending state and readable failure messages; backend model is configurable with GEMINI_MODEL.

## Important integrations
- Government portals are external links; they are not API integrations and do not submit applications inside JanSeva.
- Production password recovery and registration OTP require configured SMS delivery.
- AI requires a valid GEMINI_API_KEY and a model available to that key.
- Production deployment still requires a production database, persistent file storage, HTTPS, secure secrets, backups, rate limiting, and end-to-end testing in the target environment.

## Verification
Python syntax and frontend build should be run after dependencies are installed. This package has not been deployed or certified for production.
