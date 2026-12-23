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
