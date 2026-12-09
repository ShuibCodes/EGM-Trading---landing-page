# EGM Trading — landing page

Next.js (App Router) + Tailwind CSS v4. Mobile-first, built to turn visits into callback requests.

```bash
npm install
cp .env.example .env   # PAYLOAD_SECRET is created for you if you already ran the installer
npm run dev
```

Payload expects Node.js `22.23.5`, `24.22.3`, or `26.13.1` or newer. This machine is on 22.22.3, which is enough to run the site. Upgrade Node before using the `payload` CLI (`generate:types` fails on 22.22.3).

Stock is edited in Payload, not in code. With the dev server running, open [http://localhost:3000/admin](http://localhost:3000/admin), create the first login, then use **Website → Cars**. Changes show on the homepage as soon as you save. Untick “Show on the website” to hide a car.

The MCP server is at `http://localhost:3000/api/mcp`. In the admin, open **MCP → API Keys**, create a key, allow Cars, and replace `MCP-USER-API-KEY` in `.cursor/mcp.json`.

## Design reference

- `design/HANDOFF.md`: the full spec (layout, breakpoints, chat flow, tokens). Cursor should read it first.
- `design/mockup.html`: the interactive mockup. Open it in a browser with the `design/assets/` folder kept next to it.
- `design/screens/`: desktop reference screenshots.
- `.cursor/rules/design-system.mdc`: the visual rules, applied automatically in Cursor.

## Structure

```
app/
  (frontend)/page.tsx    Nav → Hero → Stock → Sell → Footer, wrapped in ChatProvider
  (frontend)/globals.css Design tokens (@theme) + base styles
  (payload)/             Payload admin (`/admin`) and API (`/api`)
  (frontend)/api/chat/route.ts      AI answers to free-text questions
  (frontend)/api/callback/route.ts  Validates a callback and inserts callback_requests
components/
  Chat.tsx               ChatProvider, useChat(), <ChatButton>, floating button + panel
  CarCard.tsx            Swipe carousel (scroll-snap) + callback CTA
  Hero.tsx, Stock.tsx, Sell.tsx, Nav.tsx, Footer.tsx
  ui/Blueprint.tsx       Hairline frame with "+" corner marks
  ui/icons.tsx           Lucide icons @ 1.5 stroke
lib/
  cars.ts                Car type, plus the stock used to seed Payload
  get-cars.ts            Loads visible cars from Payload for the page and chat
  site.ts                Business name + phone (placeholder)
  ui.ts                  Class recipes: btn, kicker, container, duotone
public/cars/             Car photos, named {car-id}-{n}.jpg
public/hero.avif         Hero image
public/assets/           Logo lockups, favicons, app icons, og-image (1200×630)
public/favicon.ico       16/32/48 multi-size, built from assets/favicon-*.png
app/manifest.ts          Web app manifest (home-screen icons)
```

## Chat flow

Car card, the hero, or the sell section → "Request a callback" → first name → UK phone (validated). A car card is about that car. The hero is a general callback. The sell section asks what is being sold first. A valid number is posted immediately to `/api/callback` as `{ name, phone, vehicle, carId, website }`, where `website` is an empty hidden honeypot. There is no preferred-time step. The reply says the request is registered. It does not promise that a call has started.

The panel is a modal: Tab stays inside it, Escape closes it, and focus returns to the button that opened it. The page behind it is inert while it is open.

With `site.chat` off (the current setting), the panel only collects the callback: it ends after the result and never sends free text to `/api/chat`. With `site.chat` on, free-text questions go to `/api/chat`, and the floating Chat button is available. The sell callback is available either way.

## Before launch

- [ ] Real phone number in `lib/site.ts`
- [ ] `NEXT_PUBLIC_SITE_URL` set to the live domain (social share previews need absolute URLs)
- [ ] Real prices, mileage and specs in the Payload admin (Website → Cars)
- [ ] Deliver leads from `app/(frontend)/api/callback/route.ts` (DB, email, SMS or CRM)
- [ ] Rate-limit both API routes
- [ ] Analytics events on `open` (Chat.tsx) and successful callback requests
