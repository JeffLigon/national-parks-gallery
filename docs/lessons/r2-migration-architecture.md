# Lesson: Migrating a Photo Gallery to Object Storage — the Architecture

*Captured from the National Parks Gallery project after moving ~200 gallery
photos out of the git repo and into Cloudflare R2. This is the "how it actually
fits together" note — the design decisions and the one non-obvious problem that
shaped everything.*

Companions: [object-storage-and-blobs.md](object-storage-and-blobs.md) (why
object storage exists) · [image-compression.md](image-compression.md) (why the
resized images look identical) · Plan: [../r2-migration.md](../r2-migration.md)

---

## The starting point

The site is built with **Astro** (a static-site generator). Each park page
scanned a local folder at build time and read every image off disk to get its
dimensions and EXIF date:

```js
// the OLD way, in every park page
const files = fs.readdirSync("public/images/parks/yosemite");
const photos = await Promise.all(files.map(async (f) => {
  const { width, height, dateTaken } = await getPublicImageSize(f); // reads the file bytes!
  return { src: `/images/parks/yosemite/${f}`, width, height, dateTaken };
}));
```

This worked, but it meant **every photo lived inside the git repository**. With
~200 photos the repo hit ~700 MB in the working tree and ~690 MB in git history
(git keeps every version of every image forever — see the blobs lesson). Adding
the rest of the parks would only make it worse.

---

## The one non-obvious problem that shaped the whole design

Here's the trap. Your instinct is: *"just change the image paths to point at R2
and we're done."* But look at what the build actually does — it calls
`fs.readFileSync` on each image to measure its width/height and read the EXIF
date taken.

**Once the images live in R2, they are not on disk when the site builds.** The
build server (Cloudflare's, or your laptop) cannot `readFileSync` a file that
lives in a cloud bucket. So the moment you point the paths at R2, the build
breaks trying to read dimensions that are no longer local.

PhotoSwipe (the fullscreen lightbox) *requires* width and height up front to
size the viewer. So we can't just drop that data — we have to get it from
somewhere else.

**The fix: extract the metadata once, at upload time, and commit it as JSON.**

---

## The architecture: split bytes from metadata

Each photo becomes **two things in two places**:

| The thing | Where it lives | Size | In git? |
|---|---|---|---|
| Image **bytes** (thumbnail + display) | Cloudflare R2 | megabytes | ❌ no |
| Image **metadata** (dimensions, date, URLs) | committed **JSON manifest** | bytes | ✅ yes |

The manifest (`src/data/photos/yosemite.json`) looks like:

```json
{
  "park": "yosemite",
  "hero": "https://pub-xxxx.r2.dev/parks/yosemite/hero.jpg",
  "photos": [
    {
      "filename": "DSC00134.jpg",
      "display": "https://pub-xxxx.r2.dev/parks/yosemite/DSC00134.jpg",
      "thumb":   "https://pub-xxxx.r2.dev/parks/yosemite/thumbs/DSC00134.jpg",
      "width": 3840, "height": 2565,
      "dateTaken": "2017-06-19T14:02:00.000Z"
    }
  ]
}
```

Now the build never touches image bytes — it just imports a tiny JSON file:

```js
// the NEW way
import galleryData from "../../../data/photos/yosemite.json";
const photos = galleryData.photos; // already sorted, already has dimensions
```

**Where the work moved:** metadata extraction didn't disappear — it moved
*earlier*, from every-build to once-at-upload. The `add-park` script reads each
photo's dimensions and EXIF on your machine (where the bytes are), writes them
into the manifest, and commits that. The build just consumes the result. This is
a general pattern: **do expensive work once, at the point where you have the
inputs, and commit the cheap result.**

---

## Two sizes: fast grid, full detail

Serving a 3840px display image as a grid thumbnail would mean downloading ~50 MB
just to show a page of small previews. So `add-park` generates **two** sizes per
photo:

| Size | Long edge | Quality | Used for |
|---|---|---|---|
| **thumbnail** | 800px (~110 KB) | 80 | the photo grid |
| **display** | 3840px (~1–3 MB) | 90 | the fullscreen lightbox |

The grid `<img>` loads the thumbnail; the moment you click, PhotoSwipe loads the
full display image. **Fast pages AND full 4K detail — no trade-off.** The gallery
component already supported this split: the `<img src>` is the small preview, the
link `href` is the full image. They just used to point at the same file.

---

## The hero architecture (a small design win)

Every park's banner image is a single `hero.jpg` inside its folder, uploaded to a
**predictable key**: `parks/<slug>/hero.jpg`. That predictability let the parks
listing page *derive* each card's hero from the park's slug instead of
hardcoding a path:

```astro
src={`${R2_BASE}/parks/${park.slug}/hero.jpg`}
```

This is **self-maintaining**: the day you run `add-park` for a new park (which
uploads its `hero.jpg`), its listing card lights up automatically — no editing
the listing file. It also fixed a pre-existing naming mess (one park's hero was
`grandcanyon.jpg`, no hyphen, unlike its `grand-canyon` folder). Uniform names
kill special cases.

The R2 base URL is centralized in one file (`src/lib/r2.js`) — a **single source
of truth** so switching to a custom domain later is a one-line change.

---

## The repeatable workflow

The whole point was a pipeline you run forever, per park:

1. **Curate** — copy your final picks into
   `~/projects/national-parks-gallery-photos/<park>/` (a folder *outside* the
   repo, so photos never touch git), including one `hero.jpg`.
2. **`npm run add-park -- <park>`** — resizes to two sizes, reads metadata,
   uploads to R2, writes the committed manifest.
3. **Commit & push** — only the tiny JSON + code changes. Images never enter git.

Because the 8 not-yet-done parks were given **empty manifests**, adding their
photos later is *just step 2* — the page already reads the manifest.

---

## What "stop the bleeding" vs "clean up history" means

Deleting the images from the working tree and gitignoring them **stops future
growth** — new commits won't carry images. But the ~690 MB already in git
*history* stays there (again: git keeps every blob forever). Reclaiming that
requires **rewriting history** with a tool like `git filter-repo`, which is a
separate, careful operation because it changes every commit hash. Two distinct
problems:

- **Stop the bleeding** (done): untrack + gitignore → repo stops growing.
- **Reclaim the past** (optional, later): history scrub → shrink `.git` itself.

---

## Key takeaways

1. **Static-site generators often read asset bytes at build time.** Before moving
   assets off-box, find every build-time file read — that's what breaks.
2. **Split bytes (→ object storage) from metadata (→ committed JSON).** The
   metadata is small, diffable, and lets the build work without the bytes.
3. **Move expensive work to where the inputs are, do it once, commit the result.**
   Metadata extraction went from every-build to once-at-upload.
4. **Generate multiple sizes** so you never trade page speed for detail.
5. **Predictable key naming** (`parks/<slug>/hero.jpg`) enables derived URLs and
   self-maintaining pages.
6. **Centralize external URLs** (one `R2_BASE`) so infra changes are one-liners.
7. **Untracking ≠ shrinking history** — they are two separate jobs.
