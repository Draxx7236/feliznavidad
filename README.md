# A small Christmas Eve

A pixel-art page for one person. She lights the tree, opens five presents, and at the end she isn't sitting alone any more.

## Make it yours

Everything she reads is in `src/content.ts`. Lines marked `TODO` have to be filled in, or the site won't publish.

- **Photos:** put them in `public/photos`, then add `photo: "name.jpg"` to a memory. They're cropped to a square.
- **How you two look:** change `her` and `me` (hair, hat, coat, skin).
- **Countdown:** set `backTogether` to the day you see each other again.

## Try it

    npm install
    npm run dev

Open http://localhost:3000. Add `?peek` to the address to read the time-locked envelopes early. After the ending, "Start over" resets everything.

## Publish

1. On GitHub, open the repository's Settings, then Pages, and set Source to "GitHub Actions".
2. Push to `main`. The site appears at `https://<username>.github.io/<repository>/` after a minute or two.

The page and this repository can be seen by anyone who has the link, including the photos and letters.
