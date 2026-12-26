# BookingBob — homepage

> Your business is better than your website makes it look.

The homepage for BookingBob's four services: websites (from $1,399, or $699 with the new customer offer: see `src/offer.ts`), apps, AI customer service and digital marketing.
Finished websites, recorded and always moving, carry the page. One 3D builder, Bob, walks and hops from section to
section as you scroll.

Pages: `/`, `/websites`, `/app-development`, `/ai-automation`, `/digital-marketing`, `/live-projects`, `/free-inspection`, `/missed-calls`, `/pricing`, `/why-bookingbob`, `/about` and
`/privacy-policy`. They change
without a reload, so the same Bob walks from one to the next.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

The contact form posts to `api/contact.ts` (a Vercel function), which emails the enquiry through Resend and keeps a copy in
Supabase (`supabase/enquiries.sql`). It needs `RESEND_API_KEY` in the Vercel project's environment variables. The function
doesn't run under `npm run dev`, so the form shows its error there.

## Visual direction

- **Palette:** white and `#F5F5F7`, ink `#1D1D1F`, grey `#6E6E73`. Orange `#FF7A2F` is only for the main button and
  the hard-hat mark. One black section: Why BookingBob.
- **Type:** the system font, which is SF Pro on every Apple device. Apple does not license SF Pro for use as a web
  font, so other devices get Inter, its closest free relative.
- **Bob:** the friendly veteran builder, modelled on the reference art: full grey beard and handlebar
  moustache, bushy grey brows, round black glasses, a big round nose and ears, a yellow hard hat with a
  label and side clips, a mustard short-sleeve shirt with brown cuffs, brown suspenders with metal clips,
  charcoal twill overalls with knee patches and rolled cream cuffs, brown work boots, a leather tool pouch
  and an orange clipboard he holds in both hands (actions use one hand, the other keeps the board).

## Architecture

```
public/work/               looping website recordings (.mp4) and their first frames (.jpg); small/ is for phones
src/
  config.ts                contact email and form endpoint
  App.tsx                  which page shows, smooth scroll, the one Bob
  pages/meta.ts            every page's address, title and description
  pages/                   the pages and their copy, one file each
  lib/route.ts             links between pages, back button, scroll position
  lib/store.ts             shared state between the page and Bob: play(), say(), chosen services
  lib/fx.ts                scroll-linked motion (--p), step-by-step scenes, reveals
  components/Blocks.tsx    parts the inner pages are made of: hero, points, row, dark section, steps, questions
  components/Visuals.tsx   the moving pictures: site spread, laptop and phone, chat, search, campaign
  components/Clip.tsx      a recording: loads when near, plays only while on screen
  components/BobMark.tsx   a spot where Bob stops; its position and height are set in styles.css (.mark--…)
  three/BobStage.tsx       the one Bob: how he travels, and what he does at each mark (JOBS)
  three/Bob.tsx            procedural Bob rig: face rig, 13 poses, additive layers
  three/Modules.tsx        his desk and laptop, the robot
  components/              Hero, Value, Services, Why, Pricing, Contact (form), Nav, Footer
```

Bob loads after the page, so the copy never waits for him. He is on a single transparent canvas that moves over the
page: positions are in page pixels, so while he stands still the browser scrolls him along. To give him a new stop,
add a `<BobMark>` with one of the `JOBS`.

## Speed

What loads when, in order: the page itself with its styles inside (finished HTML, so it shows before any script), the stills,
Bob, and only then the videos (`src/lib/loading.ts`). `speed.ts` puts the styles in the page and announces Bob's file up front.

- Every clip in `public/work` and `public/work/small` needs four files: `.mp4`, `.hevc.mp4` (half the size, used where the
  browser can play it), `.jpg` and `.avif`. If you replace a clip, use a new name: browsers keep the old one for a month.
- In Low Power Mode Safari (Mac and iPhone) refuses to start any video until the first click or tap. `Clip.tsx` then shows
  the same file as a moving picture, in an `<img>`, which Safari does allow.
- Record clips at 1600 px wide or more (`small/`: 960). Anything under about 1200 px looks blurry in the reel and the search
  scene. The older, smaller clips stay in the folder but are no longer shown.
- The pictures of Joe and Mia on the missed calls page (`public/work/calls`) are stills, each as `.avif` and `.jpg`.
- `src/three/stage.ts` lists the parts of three.js used in JSX. A new kind of `<somethingGeometry>` has to be added there.

## Search engines and AI assistants

`seo.ts` runs at the end of `npm run build`. It writes every page as finished HTML (most AI crawlers don't run JavaScript)
with its own title, description, canonical address and structured data, plus `sitemap.xml`, `llms.txt` and
`llms-full.txt`. The questions in the structured data are read from the page's own FAQ, so there is nothing to keep in sync.
Components are therefore also rendered without a browser: use `window` only in effects or behind a check.
Directory listing copy and status: `docs/directory-listings.md`.

Live projects are listed in `src/components/Projects.tsx`: ones we are working on now, that people can
already try and that we may show.

Customer quotes go in `src/testimonials.ts` (real ones only; while it is empty the section is not shown). What each
service includes and costs is in `src/components/Offers.tsx`. If the form, hosting or tracking changes, update
`src/pages/PrivacyPage.tsx`.

To add a page: add it to `pages/meta.ts`, write it in `pages/`, and list it in `App.tsx`. The build gives every page
its own HTML file with its own title and description, so direct links work on any static host.

The "Explore" links in Services open the service pages. The orange button on those pages opens the contact form with
that service already ticked.

The previous booking-focused version of the site is kept in `archive/booking-version-2026-12-22.zip`. The earlier
full-page 3D job site is in the git history (commit `2903a00`).

`public/561bc6223fbc89c012accb8aa6dffbe3.txt` is the IndexNow key (public on purpose): it lets us tell Bing when pages change, by posting their
addresses to `https://api.indexnow.org/indexnow`.
