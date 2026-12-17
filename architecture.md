# Starry Night Studio — Architecture & Design

## Direction
Cosmic editorial glass: a calm, starry landing page with a clearer, more welcoming voice than the original concept.

## Principles
- Put the studio and its next action first.
- Keep copy short, familiar, and easy to scan.
- Use the supplied symbol-only logo as the visual anchor.
- Make editing practical: one secure owner account and one persistent content model.

## System
A small Express server serves the Vite-built frontend and JSON APIs. MySQL stores one site-settings document and authenticated admin edits. An HTTP-only, signed `starry_admin_session` cookie protects `/api/admin/*`; the cookie is `SameSite=None; Secure` for embedded HTTPS Preview. The allowlist is fixed to `oliver529258@gmail.com` and the password is injected as `STARRY_ADMIN_PASSWORD`.

## Visual language
Near-black navy, soft lilac, ice blue, warm white, star-field texture, glass cards, restrained motion, responsive two-column-to-one-column layout. The business card keeps an empty white QR box for the owner to add a code later.

## Voice
Plain, friendly, and brief. Example lines: “Small stickers for everyday moments.” and “Follow along for new designs and shop news.”
