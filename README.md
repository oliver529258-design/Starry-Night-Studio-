# Starry Night Studio

User-friendly Starry Night Studio website with a starry-night landing page, business card view, and owner-only admin panel.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Pages

- `/` — public website
- `/business-card` — printable business card with a blank QR area
- `/admin` — owner admin login and content editor

The admin password is provided through the `STARRY_ADMIN_PASSWORD` environment variable. Do not commit passwords or `.env` files.
