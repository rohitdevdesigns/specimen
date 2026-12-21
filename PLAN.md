# Plan: from showcase to creature library

Status: draft for review, on branch `resource-library`. Nothing here is live until the branch is merged into `main`.

## The goal

A visitor finds an underwater creature, copies it, and has it moving on their own site within a minute. Everything on the site should serve that: find, preview, adjust, copy.

## Built on this branch

- **The library**: `sea-creatures.js`, one file with all four creatures and a `<sea-creature>` tag. Transparent background, dark and light pages, custom colour, speed, pointer on or off, body-part labels and live position. Tested on plain pages and in React 18.
- **The front page**: a builder that writes the code as you change it, three steps, three layouts to copy, React and JavaScript use, and every option.
- **The specimen tree**: 55 specimens in 10 groups. 4 are drawn and can be copied, 7 are up next, 44 are planned.
- **MIT licence.**

Not started: new creature drawings, individual specimen pages, and the redesign of Our Story and Field Notes.

## One file or many?

The library is a single file, about 15 KB compressed, because one link that covers everything is the easiest thing to paste. When it passes roughly 40 KB, split it so each creature loads only when used. The tag people have already pasted should keep working.

New creatures should share movement with existing ones (the rigs listed in `specimens-data.js`). That is what makes 55 of them realistic.

## The redesigned site

| Page | Now | Proposed |
| --- | --- | --- |
| Home | Done: builder, steps, layouts, options | Add newly released creatures as they arrive |
| Specimens | Tree | Tree stays as the main way to browse; the panel could gain colour and speed controls |
| Specimen page | None | One page per drawn creature: large preview, options, code, facts, licence. Good for search engines and sharing |
| Field notes | Placeholder notes | Release notes: which creatures were added and how they were drawn |
| Our story | Brand values | Short About page: why it exists, the licence, how to request a creature |

No separate Docs page for now: the front page covers it. Main navigation: How to use it, Specimens, Notes, About, GitHub.

Keep the dark sea, the glow and the live scanner labels. Use the scanner styling on the creatures only, and set buttons, code and reading text in the plain typeface so the tool parts are easy to use. The holographic cards could become the featured creature cards.

## Order of work

1. **Release version 1**: merge to `main`, then tag `v1.0.0`. The code on the front page only works for other people after both.
2. **Next batch**: moon jelly, giant siphonophore, beroe, firefly squid, vampire squid, dumbo octopus, viperfish. Six of the seven reuse a rig from the first four; the siphonophore needs a new one.
3. **Specimen pages**, one per drawn creature.
4. **Rework** Our Story into About, and Field Notes into release notes.
5. **Everything else**, in small batches, ordered by what people ask for.

## Decisions

- Licence: MIT. Decided.
- Name: open. "The Super Website" doesn't say what this is. Changing the repository name also changes the link people paste, so settle it before version 1 is released.
- Is anything missing from the tree, or in the wrong order? Open.
