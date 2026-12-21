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

## Scope: beyond the sea

The library grows past ocean life, in the same design language (glow, scanner tags, the same options):

| Realm | Examples | Status |
| --- | --- | --- |
| Ocean life | Medusa, squid, viperfish | 4 drawn, 7 next, 44 planned |
| Prehistoric | Anomalocaris, megalodon, Tyrannosaurus | 13 planned |
| Myths and legends | Kraken, leviathan, western dragon, phoenix | 7 planned |
| Originals | Trench titan, Voltjelly | 7 planned |

**Rights rule.** Only real animals, creatures from public-domain myths, and designs that are our own. No characters owned by others, such as film monsters, game creatures or mascots, and no close look-alikes. People ship this code on their own sites under the MIT licence, so one borrowed character would put them and this repository at legal risk. Giants and pocket companions fill that space with designs nobody else owns.

**New movement.** Land and air bring two new rigs: walking legs (dinosaurs, the trench titan) and a serpent coil (sea serpent, leviathan, eastern dragon). The wing rig covers dragons, pterosaurs and the phoenix.

**This changes the name question.** "Sea creatures" and the `<sea-creature>` tag no longer cover everything. Both are part of the code people paste, so they need settling before version 1 is released. Options: keep `<sea-creature>` and stay ocean-first, or pick a wider name such as `<glow-creature>` or `<creature-scan>`.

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
- Name: open, and now wider than the site title. The library name, the tag name and the repository name are all in the code people paste, so settle them before version 1 is released.
- Is anything missing from the tree, or in the wrong order? Open.
