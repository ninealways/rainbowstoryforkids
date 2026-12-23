# Rainbow Story For Kids

A playground for little learners, filled with the videos and Shorts of the
Rainbow Story For Kids YouTube channel.

- **Magic box**: tap it for a surprise video, letter or number.
- **ABC, 123, अ आ इ**: hear, trace and watch. Hindi vowels use the channel's own recordings and drawings.
- **Games**: balloon pop, find the pairs, how many?
- **Colouring** and **Shapes & colours**.
- **Stickers**: finishing something wins a star, two stars win a sticker (saved in the browser only).
- **Videos**: every video, Short and playlist, playing inside the site.

## Add a character

Add one line to `CAST` in `lib/cast.js`. The character then appears in the garden,
hosts lessons, cheers after games and gets a colouring page.

```js
// a picture with a clear background, saved in public/cast/
{ id: "tara", name: "Tara", color: "#ffb400", image: "/cast/tara.png" }

// or a drawing function from the video kit
{ id: "tara", name: "Tara", color: "#ffb400", draw: tara }
```

## Run locally

```bash
npm install
npm run dev:clean
```

Open `http://localhost:3000`.

The development server intentionally uses webpack because the current Next.js
16 Turbopack development server can intermittently produce a stale React Client
Manifest error after switching between development and production builds.

## Production

```bash
npm run build
npm start
```

The project can be deployed directly to Vercel. `lib/youtube.js` reads the
channel's feed and pages at most every five minutes, so new uploads appear by
themselves. `lib/topics.js` sorts them by title. If YouTube cannot be reached,
the site shows the list in `lib/saved-videos.js`.

## Stats

`/stats` is a private page with visitors, videos, lessons, games, countries and link taps. Nothing on the site links to it and search engines are told to skip it.

- **Turn it on:** in Netlify, add an environment variable called `STATS_PASSWORD` with at least 12 characters, then deploy again. Without it the page answers "Not found". Changing it signs every browser out.
- **What is saved:** one record of totals per day in Netlify Blobs. No names, IP addresses or visitor IDs. The browser itself remembers the date of its last visit.
- **Your own visits:** a browser that has signed in to `/stats` stops being counted.
- **Test deploys** count separately from the live site.
- **Adding something new to count:** call `count(kind, id)` from `lib/count.js`, and allow it in `KNOWN` in `app/api/count/route.js`. New pages also need adding to `KNOWN.page`.
