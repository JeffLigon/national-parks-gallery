# How Did We Get to Astro? From Hand-Written HTML to the National Parks Gallery

If you learned HTML in the 1990s, you could open a text editor, write an `<h1>`, add an `<img>`, and open the file in a browser. You can still do that. Astro changes the steps between what you edit and what the browser receives. The Carlsbad Caverns page is a way to see exactly what those steps buy you.

## 1. The 1990s web, one file at a time

For a small site, the file you edited was often the file your web server sent. To make a new page, you might copy an existing one, change the heading and text, then upload it. Links took visitors to another document, and images were separate files the browser fetched. Bigger sites already had ways to generate pages on the server, but a hand-written site needed no build step.

Your memory of numbered HTML versions is right. The Internet Engineering Task Force (IETF) published **HTML 2.0** as RFC 1866 in 1995. The World Wide Web Consortium (W3C) later published **HTML 3.2** in 1997 and **HTML 4.01** in 1999. These were shared specifications that browser makers and site authors could work from. A browser could support a feature before it was standardized, and a published standard could take time to show up consistently in browsers. [HTML 2.0 RFC](https://www.rfc-editor.org/rfc/rfc1866) · [W3C HTML 4.01 and its history](https://www.w3.org/TR/html401/intro/intro.html)

That “bleep” tag was probably **`<blink>`**, which made text flash on and off in Netscape Navigator. It was a browser extension and never became an HTML standard. Internet Explorer had its own attention-grabber, `<marquee>`, which scrolled text. A tag could be famous enough to earn warnings from other developers simply because people saw it on real pages. [MDN on the blink element](https://developer.mozilla.org/en-US/docs/Glossary/blink_element)

Two other pieces of the browser grew up alongside HTML. CSS gave authors a shared way to describe how elements should look. The W3C published CSS1 in 1996. A shared stylesheet meant you could change heading colors across a site in one file. JavaScript gave the page behavior, such as responding to a click or updating text after the page loaded. HTML, CSS, and JavaScript still do those jobs in the gallery today. [W3C CSS1 recommendation](https://www.w3.org/TR/REC-CSS1/)

## 2. Templates made it practical to maintain a whole site

Imagine hand-writing twenty park pages. Copying a header is quick once. Changing that header on all twenty pages is tedious, and each copy can drift. A template lets you describe the shared structure once and pass in the details that vary, such as a park name and a list of photos. The template can loop through the list and write every image tag.

There are different times to do that work. In a classic server-rendered setup, a program such as a PHP script could fill in the template when a visitor requested the page. A **static site generator** can do the same work when you build the site and save the result as an HTML file. The host can then serve that file to each visitor. Both approaches give you a page generated from shared source. The distinction is when the HTML gets made. [Astro routing and rendering](https://docs.astro.build/en/guides/routing/)

## 3. Browsers started doing more of the work

In the 2000s, AJAX helped popularize a different experience. JavaScript could ask the server for data in the background and update part of the current page. Think of a webmail inbox that fetches new messages while you stay on the same screen. A full-page navigation would interrupt what you were doing. [MDN on AJAX](https://developer.mozilla.org/en-US/docs/Glossary/AJAX)

As more interfaces behaved like applications, developers needed ways to organize all the moving parts. A **component** packages a piece of an interface, such as a photo card or search box, so you can reuse it with different inputs. Libraries such as React made components a common way to build interfaces. Some sites took this further with a **single-page application** (SPA), where JavaScript handles much of the navigation and updates the interface in place. This was a good fit for apps with lots of interactions and shared state. On a page whose main job is to show a story and some photos, building the initial interface in the browser can make visitors download and run code before they can see the content. [React on components](https://react.dev/learn/your-first-component) · [MDN on single-page applications and session history](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API)

HTML standards took their own path during these years. The W3C published XHTML 1.0 in 2000, reformulating HTML 4.01 in XML. The Web Hypertext Application Technology Working Group (WHATWG) began work in 2004 on evolving HTML for web applications while maintaining compatibility with existing pages. The W3C published an HTML5 Recommendation in 2014. In 2019, the organizations agreed to collaborate on a single version of HTML through WHATWG, which maintains it as a **Living Standard**. That standard is updated continuously. Browser features and authoring tools still evolve on their own schedules. [WHATWG history of HTML](https://html.spec.whatwg.org/multipage/introduction.html#history) · [Library of Congress HTML format history](https://www.loc.gov/preservation/digital/formats/fdd/fdd000475.shtml)

## 4. Astro combined components with prebuilt HTML

Astro 1.0 arrived in 2022 as a framework for content-focused sites. It gives you components for writing and maintaining the site, then renders those components to HTML. If you need a browser feature such as a live search box, you can opt that component into running client-side JavaScript. The **islands** approach, described by Jason Miller in 2020, puts interactive parts on a page that already has its content in HTML. Astro can also render pages on request. This gallery uses Astro's default static output, so the page HTML is generated at build time. [Astro 1.0 announcement](https://astro.build/blog/astro-1/) · [Islands Architecture](https://jasonformat.com/islands-architecture/) · [Astro islands documentation](https://docs.astro.build/en/concepts/islands/)

## 5. Follow the Carlsbad Caverns page from source to browser

| Where to look | What happens |
| --- | --- |
| [Carlsbad Caverns page](../../src/pages/parks/carlsbad-caverns/index.astro) | Its location under `src/pages` gives it the URL `/parks/carlsbad-caverns/`. Between the two `---` lines, the page imports photo data and defines the park name, description, and travel information. Astro runs this code when it builds the page. |
| [Shared park layout](../../src/layouts/ParkLayout.astro) | The page passes its data into `<ParkLayout>`. These inputs are called **props**. The layout turns `{park.name}` into the text in an ordinary `<h1>` and puts `{park.description}` in a paragraph. So you edit the Carlsbad wording in its page file and shared markup here. |
| [Photo data](../../src/data/photos/carlsbad-caverns.json) and [gallery component](../../src/components/LightboxGallery.astro) | The gallery loops over the photo records with `photos.map(...)` during the build and writes an `<a>` with an `<img>` inside for each photo. The link points to the larger image and the image tag displays the thumbnail when those variants are available. The browser can display the gallery using ordinary HTML. |
| [PhotoSwipe initializer](../../src/components/PhotoSwipeInit.jsx) | The layout uses `<PhotoSwipeInit client:load ... />` to start the lightbox in the browser. Here React runs the initializer, and PhotoSwipe gives clicks the overlay behavior. With JavaScript disabled, the photo links still work as ordinary links to the images. |

The two uses of JavaScript are worth following in the file. The `photos.map(...)` loop **generates** the HTML before deployment. The code behind `client:load` **adds behavior** once a visitor loads the page. Both are part of writing the gallery, but they run in different places. [Astro component syntax](https://docs.astro.build/en/basics/astro-components/) · [Astro client directives](https://docs.astro.build/en/reference/directives-reference/#client-directives)

## Try it on the page you were editing

1. Run `npm run dev` from the gallery repo and open `/parks/carlsbad-caverns/` on the local server.
2. Use **View Page Source** and search for `park-hero__title`. Compare the heading in the HTML to `{park.name}` in the layout. Find a photo link and compare it to the `photos.map(...)` block in the gallery component.
3. Disable JavaScript in your browser's developer tools and reload. The title, description, and photo links should still be there. Open a photo to see what the link does without PhotoSwipe, then re-enable JavaScript and compare.

View Page Source shows the HTML response, the same layer you worked with when you edited a page directly in the '90s. The `.astro` files give you a way to produce that HTML from shared layouts and photo data. This fits into the [gallery's learning path](../../README.md) where shared layouts and metadata turn a hand-built photo page into a site you can maintain park by park.


## 6. How one CSS change brightened all 15 park banners

Look at the snow in the [Mount Rainier banner](../../src/pages/parks/mount-rainier/index.astro). How can we keep the snow bright and still read a white title over the picture?

You spotted the trick on the homepage. The shading is strongest along the bottom edge and fades as you move up. The photograph itself stays the same. This is a practical example of [Phase 3 of the learning plan](../../README.md), where we learn how HTML and CSS work together.

### Follow one heading from Astro to HTML to CSS

Start at the bottom of Mount Rainier’s `index.astro`. You’ll find this line.

```astro
<ParkLayout park={park} galleryData={galleryData} galleryId={galleryId} />
```

Each of the 15 park pages calls the same [ParkLayout.astro](../../src/layouts/ParkLayout.astro) with its own data. Find the heading in that layout.

```astro
<h1 class="park-hero__title">{park.name}</h1>
```

Astro fills in the name when it builds each page. Compare the HTML a browser receives on two different visits.

```html
<!-- Mount Rainier page -->
<h1 class="park-hero__title">Mount Rainier National Park</h1>

<!-- Carlsbad Caverns page -->
<h1 class="park-hero__title">Carlsbad Caverns National Park</h1>
```

**HTML** (HyperText Markup Language) gives the words a job. The opening `<h1>` and closing `</h1>` mark the main heading. The `class` attribute gives that heading a reusable label. Notice what stayed the same when the park name changed.

**CSS** (Cascading Style Sheets) describes how the browser should display elements. Here’s one declaration from [global.css](../../src/styles/global.css), shown on its own.

```css
.park-hero__title {
  line-height: 1.2;
}
```

- The **selector** `.park-hero__title` means “find elements with this class.” The dot belongs in CSS. Leave it off in the HTML class name.
- The **property** `line-height` controls the height of a line of text.
- The **value** `1.2` makes each line 1.2 times the font size. You’ll notice this most when a long park name wraps onto two lines.

The double underscore in `park-hero__title` is a naming convention. It helps us recognize the title as part of the banner. The browser treats the whole name as one label.

### How does the browser find the stylesheet?

[ParkLayout.astro](../../src/layouts/ParkLayout.astro) wraps the park content in `<Layout>`. Near the top of [Layout.astro](../../src/layouts/Layout.astro) you’ll see the connection.

```astro
import "../styles/global.css";
```

Astro includes those styles when it builds the site. On whichever park page you open, the browser applies the rules whose selectors match that page’s HTML.

**The brightness edit happened in `src/styles/global.css`.** The Astro layouts already supplied the same class names on every park page. That’s why a single edit worked for all 15. A future park using this layout gets the same treatment automatically.

The [homepage slideshow](../../src/pages/index.astro) has its own rule, `.slide::after`, in the page’s `<style>` block. We used the same gradient values in both places. Changing the park gradient later will leave the slideshow alone. That’s a useful distinction between *matching designs* and *sharing a rule*.

### How do you put a shadow over a photo without dimming the words?

Find `<!-- Park Hero -->` in the park layout. Here’s the structure with a few details omitted.

```astro
<section class="park-hero">
  <div class="park-hero__image" style={`background-image: url('${park.hero}');`}></div>
  <div class="park-hero__overlay"></div>
  <div class="container park-hero__content">
    <h1 class="park-hero__title">{park.name}</h1>
  </div>
</section>
```

Why include an empty `<div>`? A box can have a background even when it has no text. Imagine looking at the banner from the side.

```text
Closest to you    Content     White lettering and buttons
                  Overlay     Clear at the top, shaded at the bottom
Farthest away     Image       The original park photograph
```

The outer section uses `position: relative` so the two absolutely positioned boxes have a reference frame. On the image and overlay, `inset: 0` puts all four edges against the banner’s edges. The overlay comes after the image in the HTML, so it paints over the image. The positioned content has `z-index: 2`, which keeps the lettering above both layers. The grid’s `align-items: end` places the content at the bottom.

### What made the old banners so dark?

The old image rule used `filter: brightness(0.65)`. That reduced the brightness of the **entire** image to 65%. Then a second layer added black shading at 35% opacity at the top and 75% at the bottom. Even the sky had both effects applied to it.

We removed the brightness filter from `.park-hero__image` and changed the background of `.park-hero__overlay`. Here’s the new rule with the gradient spread over several lines.

```css
.park-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    transparent 32%,
    rgba(5, 16, 19, .16) 52%,
    rgba(4, 14, 17, .86)
  );
}
```

Read the gradient from top to bottom, its default direction. Each entry is a **color stop**. The browser smoothly blends the colors between stops.

| Position down the banner | What you see |
| --- | --- |
| Top through 32% | The overlay is completely transparent. You see the original sky or mountain. |
| 52% | The overlay has reached 16% opacity. A light shade starts to separate the text from the scenery. |
| Bottom edge | The overlay reaches 86% opacity. The last stop defaults to 100% of the height. |

Here’s the part worth remembering. In `rgba(5, 16, 19, .16) 52%`, **52% tells you where** and **.16 tells you how opaque**. The first three numbers are red, green and blue. Together they make a very dark blue-green. The fourth number, called *alpha*, runs from 0 (clear) to 1 (solid).

We also added a small `text-shadow` behind the letters. It helps the white text stand out when it crosses a patch of snow. None of these edits require uploading a new photograph to R2.

### Try it yourself in the browser

1. Open Mount Rainier on your local preview. Right-click the park title and choose **Inspect**. In the HTML panel, find the nearby `<div class="park-hero__overlay">` and select it.
2. In **Rules** (Firefox) or **Styles** (Chrome or Edge), find the overlay’s `background` declaration. Before changing anything, predict which part of the picture will brighten most if you turn it off.
3. Uncheck the declaration. Look at the sky, then the area behind **View Gallery**. Turn it back on. Did the white lettering itself change color, or did its surroundings change?
4. With the browser wider than 560 pixels, change only `.86` to `.40`. Watch the bottom brighten. Restore `.86`, then change `32%` to `10%`. This time the shading begins higher up. Reload to discard your experiments.
5. Narrow the window to 560 pixels or less. Look for the active `@media (max-width: 560px)` rule. Its gradient starts fading immediately to help when the text wraps higher up the picture. Both rules have the same selector. At this width the later one wins. That’s the **cascade** in action.

### Prove that one edit reaches multiple pages

With `npm run dev` running, open Mount Rainier and Carlsbad Caverns in separate local tabs. Keep the homepage open in a third tab. In VS Code, find `.park-hero__overlay` in `src/styles/global.css` and temporarily add these two lines inside its braces.

```css
outline: 5px solid orange;
outline-offset: -5px;
```

Save the file. Both park banners should now have orange borders. The homepage should look exactly as it did before. **Undo both lines and save again.** Check that the borders disappear.

A developer tools edit affects the page open in that tab. Saving the source stylesheet affects every matching page on your local development server. Visitors see the change after you publish through GitHub and Cloudflare Pages.

**Quick check.** Where would you edit a typo in Mount Rainier’s story? Where would you move the subtitle above the title on every park page? Where would you change the subtitle’s color everywhere?

The answers, in order, are Mount Rainier’s `index.astro` for its content, `ParkLayout.astro` for the shared HTML structure, and `.park-hero__subtitle` in `global.css` for its appearance.
