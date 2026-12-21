# Lesson: Adding the next national park

Imagine coming home from Acadia with a folder of photographs. The goal is one new gallery that also appears on the map, in the visit table and on All Parks. This example uses **Acadia** for the name and **acadia** for the slug. Substitute the actual park throughout.

## 1. Choose the name once

Look up the exact park name in `src/data/parkLocations.ts`. That spelling connects the map to the visit list. Choose a short, unique slug in lowercase with hyphens between words. The folder, JSON filename and page URL all use that slug.

For a return trip, reuse the existing slug and add the new year to its visit record. Keep the previous photographs in the working folder. The upload script rebuilds the entire gallery list from that folder.

## 2. Prepare the photographs

1. Back up the originals. In the separate photo staging project, create the folder `acadia`. Remove a leading + if it was used to mark unfinished work.
2. Put working copies directly in that folder. Use JPEG, PNG or WebP. Give each photo a unique filename before its extension. Both `lake.png` and `lake.jpg` would become `lake.jpg`.
3. For HEIC files, keep the originals safely outside the working folder. Convert copies with a photo editor or the project’s converter. The converter requires `heif-convert` and **deletes each input after successful conversion**. Run it only on copies in a dedicated folder. Check orientation and capture dates afterward.
4. Choose a landscape photo and save a JPEG copy as `hero.jpg`. Keep the photograph under its original name too if it should appear in the gallery. The script excludes the specially named hero from the gallery count.

## 3. Generate the photo list

Open the site project in a terminal with Node 24 and the project's local storage settings available. Check the folder and slug before running this command. It uploads to live storage immediately and can replace photos with matching names.

```sh
npm run add-park -- acadia
```

The script makes display images and thumbnails, uploads them and writes `src/data/photos/acadia.json`. Compare the reported count with your selection. Check the hero and the first and last filenames. The script sorts by the camera’s capture time. Undated photos come last in filename order.

For an exception, see `src/pages/parks/smoky-mountains/index.astro`. Its `photoPositions` list pins two photos. Position 1 means the first photograph. Keep overrides in the page so regenerating the JSON preserves them.

## 4. Connect the gallery to the site

| File | Change |
| --- | --- |
| `src/pages/parks/acadia/index.astro` | Copy the Glacier Bay page into this new location. Change the JSON import to `../../../data/photos/acadia.json` and the gallery ID to `acadia-gallery`. Replace the park name, location, year, subtitle, story, travel directions and lodging. Keep `hero: galleryData.hero` and the shared ParkLayout. |
| `src/pages/parks.astro` | Add a card to the parks array with the slug, full name, location, yearVisited and blurb. The card uses the uploaded hero. |
| `src/data/visits.ts` | Add one record in first-visit order. Use the exact short map name, matching slug, location and an array of actual visit years. |

For a park already plotted, the visit entry activates its map link. If the park is missing from the map, add a public park reference point with longitude and latitude. The table and statistics update automatically. The About collage shows up to 15 snapshots. Review it after adding a park. The five homepage slides and story photographs are handpicked and can stay as they are.

## 5. Preview and publish

Run `npm run dev` and open the local address printed by Astro. Before publishing, check these items.

- Open the new gallery from All Parks, the visit table and the map. Each should lead to the same page.
- Check the banner, writing, lodging links, first and last photos, arrows, fullscreen and close controls. Repeat on a narrow screen.
- Confirm the park count increased by one and the photo total increased by the gallery count. A separate hero adds nothing to that total.
- Run `npm run build`. Review `git status --short` and stage the new Astro page, generated JSON, card list, visit list and any intentional map edits. Keep originals, credentials and local settings out of Git.
- Review `git diff --cached`, commit the selected files and push the production branch to GitHub. Cloudflare Pages builds the site from that push. Open the public site and repeat the new gallery checks.

For a wording correction, edit the Astro page and publish the code change. No photo upload is needed.
