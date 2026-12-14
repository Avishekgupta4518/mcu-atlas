# MCU Atlas

A fan-made chart of the Marvel Cinematic Universe. Theatrical films and Disney+ series are laid out in release order and story order, and picking a character draws the titles they belong to.

**Live:** [https://mcu-atlas-nine.vercel.app/](https://mcu-atlas-nine.vercel.app//)

## What you can do

- Switch between release order and a curated story order.
- Filter by movies or series, live-action, animated, or shorts, and by phase.
- Scroll a phase timeline. Movies sit above the spine, series sit below it.
- Open a title for a short summary, then jump to a character from that title.
- Search a character and see how they connect across phases. Solid links are main appearances. Dashed links are variant or off-timeline appearances.

The catalog runs through 9 December 2026. Avengers: Doomsday is included as upcoming. Avengers: Secret Wars (2027) is not on the chart.

One-Shots, Special Presentations, Netflix shows, and Sony-only films are outside this chart.

## Stack

React 19, TypeScript, and Vite. Posters and portraits are static files in `public/`. Supabase stores shared title ratings and reviews.

## Shared ratings and reviews

Each title detail includes a 1–5 star rating and a public review form. Reviews can be submitted without an account; display names are optional, and the latest 20 reviews appear for each title.

To enable shared reviews:

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project API settings.
4. Add those same variables to the production hosting environment and redeploy.

Only use the Supabase publishable/anonymous key in the client. Never put a `service_role` key in a `VITE_` variable. Review text and display names are publicly readable; anonymous submissions do not currently have account-based moderation or rate limiting.

## Disclaimer

Marvel, its characters, and its artwork belong to Marvel. This fan chart is not affiliated with or endorsed by Marvel or Disney.

## Author

Made for fun by [Avishek](https://www.avishekgupta.com.np/).
