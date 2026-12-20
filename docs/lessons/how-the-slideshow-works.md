# Lesson: What happens when you click Next?

Open the [homepage](/) in another tab. Pause the slideshow and click the right arrow. The photograph fades, the park name changes, and the smaller link goes to a different gallery. The gold button stays put. How does the browser know which parts to change?

## 1. Find the two clocks in an Astro file

Open `src/pages/index.astro`. The code between the two lines of three dashes runs when Astro **builds** the site. The code inside `<script>` runs later, in **each visitor’s browser**. Both sections use a variable named `slides`. They hold different things.

| Where | What one slide contains | What the code does |
| --- | --- | --- |
| Above the second line of dashes | A park identifier, name, state, filename and photo description | Uses `slides.map(...)` to produce one HTML block per photograph |
| Inside the script | An element in the browser’s live page, called the DOM | Uses `document.querySelectorAll(".slide")` to find those blocks and switch between them |

Imagine two people opening the site together. They receive the same five blocks of HTML. One can pause on Yosemite while the other moves to Crater Lake. Each browser has its own `current` variable, which remembers the position. Programmers call that remembered information **state**.

## 2. Watch the browser change the page

1. In Firefox, pause the show. Press F12 and choose **Inspector**. In **Search HTML** enter `.slide.current` and press Enter.
2. Look for `data-park` on the selected row. Predict what will happen to that row when you click the right arrow on the page.
3. Click the arrow. The old row loses the word `current` and its `aria-hidden` becomes true. The incoming row gains `current` and becomes available to screen readers.
4. Search for `.featured`. Watch its `href` change as you advance. The gold link always goes to `/parks/` because it sits outside the repeated slides and the script only rewrites the smaller link.

Try a second experiment. Select a slide and find the **.slide** rule in the middle Rules pane. Hover over `transition: opacity 1.3s` and uncheck it. Click Next again. The photo now cuts straight to the next one. Check the box to restore the fade. Refreshing also restores the original styles. If reduced motion is enabled, transitions are already off.

That separates two jobs. JavaScript chooses the active slide by changing a class. CSS turns the change from zero to full opacity into a fade. The gentle zoom is a separate CSS animation named `drift`.

## 3. Work out how the show loops

The five slides have indexes 0 through 4. The counter adds one for people reading it. In `schedule()`, the browser picks the next photo to prepare using this expression.

```js
(current + 1) % slides.length
```

The percent sign means “take the remainder.” On Mount Rainier, the last slide, that becomes `5 % 5`, or zero. That brings you back to Yosemite. Try pressing Previous on Yosemite. Why does the more general formula in `show()` add the slide count before taking the remainder? With a step of −1, `(0 - 1 + 5) % 5` gives 4, a valid index.

## 4. Handle a slow connection

The first image has a real `src`. The other addresses start in `data-src`, a place to store information without immediately requesting the files. While playing, `schedule()` starts loading the next image and sets an eight-second timer. When the timer fires, it calls the same `show(1)` function as the right arrow.

```js
const token = ++request;
// Other work happens here
await load(index).decode();
if (token !== request) return;
```

This shortened excerpt shows how we handle a **race condition**. Suppose Next starts request 7, then you press Pause before the image finishes. Pause increments the request number to 8. When request 7 finally finishes decoding, its number is stale. The function exits without replacing the photograph you wanted to keep. The full version also tries another slide if an image fails.

In Firefox’s **Network** tab, filter for images and reload. Look for the first two slideshow filenames, `P6200256.jpg` and `IMG_3809.jpg`. If automatic playback is enabled, both can start loading before you see the second slide. Cached images may finish almost instantly.

## 5. Make the layout respond

In the Inspector, select `section.slideshow`. A **ResizeObserver** watches the header and writes its measured height into a CSS variable named `--header`. The slideshow uses `calc((100svh - var(--header, 64px)) * .85)`. With an 800-pixel small viewport height and a 60-pixel header, that gives 629 pixels, subject to a minimum height. The remaining space hints that there’s more to read below.

Narrow the window and watch the controls move. CSS media queries handle those layout changes. The script also checks the visitor’s reduced-motion preference before starting playback and stops scheduling advances while the tab is hidden.

## 6. Connect the homepage to About and a future map

The shared list in `src/data/visits.ts` has one record per park. The homepage uses its length for the gold button. The visit table turns each record into a row. About uses two other array operations.

- **flatMap** gathers the year lists into one sequence. Hot Springs contributes both 2016 and 2020 while remaining one park.
- **reduce** starts at zero and adds each gallery’s photo count to a running total. That’s where the number of photographs comes from. A count-up effect would only change how that total appears.

Try this Phase 6 exercise in the Firefox Console. These three sample records use the same structure as the visit list.

```js
[
  { name: "Olympic", years: [2021] },
  { name: "Mount Rainier", years: [2022] },
  { name: "North Cascades", years: [2023] }
].filter(park => park.years.includes(2022)).map(park => park.name)
```

Predict the answer before pressing Enter. You should see Mount Rainier. Change 2022 to 2023 and try again. **filter** decides which records to keep. **map** decides what to return for each one.

A park map could use the same idea. Match a list of public park locations to our visit records using each park’s identifier. Show only matches at first, then allow visitors to show the whole list. Nearby parks can overlap at national scale, so keep the table available for precise selection. Park locations are enough for this feature. Individual photo GPS data can stay private.

## 7. How this lesson became a page

Open `src/pages/tech-docs/[...lesson].astro`. The reviewed list of articles feeds `getStaticPaths()`. Astro builds one index plus a page for each article. The small About link makes the guides easy to revisit. Anyone with the URL can read them, so only reviewed material belongs in that list.
