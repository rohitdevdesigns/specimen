# Plan: from showcase to creature library

Status: draft for review, on branch `resource-library`. Nothing here is live until the branch is merged into `main`.

## The goal

A visitor finds an underwater creature, copies it, and has it moving on their own site within a minute. Everything on the site should serve that: find, preview, adjust, copy.

## Built on this branch

- The specimen tree on `specimens.html`: 55 specimens in 10 groups. 4 are drawn, 7 are up next, 44 are planned.
- Filters for status and depth, plus search, a detail panel, and a link for each specimen (`specimens.html#moon-jelly`).
- `specimens-data.js`, the single list behind the tree. Adding or reprioritising a specimen is a one-line edit.

Not started: copyable code, new creature drawings, and the redesign of the other pages.

## What people will copy

Three ways in, simplest first. The code below is a proposal; none of it works yet.

**1. Paste a tag**

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/rohitdevdesigns/the-super-website@1/library/medusa.js"></script>
<sea-creature name="medusa" style="width: 400px; height: 500px"></sea-creature>
```

**2. Use it from JavaScript or a framework**

```js
import { mount } from './medusa.js';
const creature = mount(element, { color: '#6ff3ff', speed: 1, labels: false });
creature.destroy();
```

**3. Download**: one self-contained `.js` file per creature, plus a transparent PNG still.

Every creature should:

- have a transparent background, with no page styles or fonts required
- offer the same few options: colour, speed, size, react to pointer, labels on or off
- pause off-screen and respect reduced-motion settings
- have no dependencies

## What has to change in the code

All four creatures currently live inside `scan.js`, mixed in with the page's labels, black background, depth readout and sound. They can't be copied out as they are.

| New piece | Job |
| --- | --- |
| `library/core.js` | Canvas sizing, timing, pausing, pointer, the `<sea-creature>` tag |
| `library/rigs/` | Shared movement: bell, comb, mantle, chain, fish, wing, radial, segment, rooted, shell |
| `library/species/` | One small file per creature: shape, colour, details |
| `scan.js` | Keeps only the scanner effect, and draws creatures from the library |

The rigs are what make 55 creatures realistic. A moon jelly reuses the medusa's bell movement and changes the shape and markings.

One known problem: the creatures are drawn by adding light, so they fade out on pale backgrounds. They need a second drawing mode for light sites.

## The redesigned site

| Page | Now | Proposed |
| --- | --- | --- |
| Home | Showcase headline, idea cards, contact form | One live creature with its copy button, featured creatures, a three-step "how to use it" |
| Specimens | Tree | Tree stays as the main way to browse; the panel gains colour and speed controls and a Copy button |
| Specimen page | None | One page per drawn creature: large preview, options, code, facts, licence. Good for search engines and sharing |
| Docs | None | Install, options, framework examples, performance |
| Field notes | Placeholder notes | Release notes: which creatures were added and how they were drawn |
| Our story | Brand values | Short About page: why it exists, the licence, how to request a creature |

Main navigation: Specimens, Docs, Notes, About, GitHub.

Keep the dark sea, the glow and the live scanner labels. Use the scanner styling on the creatures only, and set buttons, code and reading text in the plain typeface so the tool parts are easy to use. The holographic cards could become the featured creature cards.

## Order of work

1. **Agree the plan.** Review the tree and settle the decisions below.
2. **Make one creature copyable.** Pull the medusa out of `scan.js`, then test it on a blank page, a light page, and a React app. This proves the approach before anything else is built on it.
3. **Convert the other three**, and add the copy panel to the tree.
4. **Redesign** Home, the specimen pages, Docs and About around real, working code.
5. **First release**: 4 creatures, tagged as version 1 and merged to `main`.
6. **Next batch**: moon jelly, giant siphonophore, beroe, firefly squid, vampire squid, dumbo octopus, viperfish. Six of the seven reuse a rig from the first four; the siphonophore needs a new one.
7. **Everything else**, in small batches, ordered by what people ask for.

## Decisions needed

1. **Licence.** The repository has none, so legally nobody may reuse the work yet. Suggested: MIT, which allows free use, including commercial, if the notice stays in the code. Alternative: CC BY 4.0, which requires visible credit.
2. **Name.** "The Super Website" doesn't say what this is. A name about sea creatures would be easier to find and remember.
3. **Starting format.** Suggested: animated code first, with PNG stills. SVG and video could follow if people ask.
4. **The tree.** Is anything missing, or in the wrong order?
