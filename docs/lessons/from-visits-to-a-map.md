# Lesson: How a list of visits becomes a map

Start on the homepage at **Where We’ve Been**. Choose **All parks** and select Acadia from the alphabetical list. Now select Mount Rainier. Why does a gallery link appear for one and disappear for the other?

## 1. Connect two lists

Open `src/data/parkLocations.ts` and find Mount Rainier. Its longitude is −121.75 and its latitude is 46.85. Negative longitude puts it west of Greenwich. Positive latitude puts it north of the equator. These coordinates represent the park, not the spot where any particular photograph was taken.

Now find Mount Rainier in `src/data/visits.ts`. That row holds a year and a slug, the short name used in the URL. In `src/components/TravelMap.astro`, this line connects the lists.

```js
const visit = visits.find(v => v.name === name);
```

Read it aloud as “give me the first visit whose name matches this park.” Acadia has a location but no matching visit, so `find` returns `undefined`. Mount Rainier has both. Its slug gives us the path `/parks/mount-rainier/`.

The spelling matters. If a park gets renamed in only one list, the build checks for a missing match. This is a good reason to use permanent identifiers as a collection grows.

## 2. Turn coordinates into a picture

A globe is curved and your screen is flat. A **projection** is the calculation that translates a place on that globe into a position on the screen. Our D3 projection takes longitude first, then latitude.

```js
const xy = project([lon, lat]);
```

The map uses a drawing area 900 units wide by 552 units high. Imagine a marker at x = 450. Its left position is 450 ÷ 900 × 100, or 50%. Resize the browser and it stays halfway across. CSS positions every marker this way.

Alaska and Hawaii appear as insets. American Samoa and the Virgin Islands fall outside this projection, so they have their own buttons. We also spread close dots slightly so you can select both of them. Use a trail map for navigation.

## 3. See what the filter actually does

1. In Firefox, choose **Visited**, press F12 and open **Inspector**.
2. In **Search HTML**, enter `button[data-name="Acadia"]` and press Enter. Look for the word `hidden` on the selected button.
3. Click **All parks** on the page. The same button is still selected in the Inspector. What disappeared?
4. Switch back. The browser restores `hidden`. Astro already supplied every button when it built the page. JavaScript changes which ones are visible without requesting a new page.

Try this in the Firefox Console before and after switching views.

```js
document.querySelectorAll("button[data-name]:not([hidden])").length
```

The square brackets test for an HTML attribute. The `:not` part excludes hidden buttons. Remove `:not([hidden])` and run it again. Why does the answer now stay the same in both views?

## 4. Follow one click

Search the component for `selectPark`. The dot and the alphabetical picker both call this function. It updates the selection, reads the visit years, updates the link and marks the selected button with `aria-pressed`. Sharing one function keeps the two ways of choosing a park in sync.

Try selecting Carlsbad Caverns, then Guadalupe Mountains. They're neighbors on the map, and both have the same visit years. Hover over **View gallery** each time and check the destination in the browser’s lower corner. The slug tells the two galleries apart.
