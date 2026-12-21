# Plan: from showcase to creature library

Status: draft for review, on branch `resource-library`. Nothing here is live until the branch is merged into `main`.

## The goal

A visitor finds an underwater creature, copies it, and has it moving on their own site within a minute. Everything on the site should serve that: find, preview, adjust, copy.

## Built on this branch

- **The library**: `specimen-scan.js`, one file with all four creatures and a `<specimen-scan>` tag. Transparent background, dark and light pages, custom colour, speed, pointer on or off, body-part labels and live position. Tested on plain pages and in React 18.
- **The front page**: a builder that writes the code as you change it, three steps, three layouts to copy, React and JavaScript use, and every option.
- **The specimen tree**: 55 specimens in 10 groups. 4 are drawn and can be copied, 7 are up next, 44 are planned.
- **MIT licence.**

Not started: new creature drawings, individual specimen pages, and the redesign of Our Story and Field Notes.

## Scope: beyond the sea

The library grows past ocean life, in the same design language (glow, scanner tags, the same options):

| Realm | Examples | Status |
| --- | --- | --- |
| Ocean life | Medusa, squid, viperfish | 25 drawn, 30 planned |
| Prehistoric | Anomalocaris, megalodon, Tyrannosaurus | 13 planned |
| Myths and legends | Kraken, leviathan, western dragon, phoenix | 2 drawn, 5 planned |
| Originals | Trench titan, Voltjelly | 7 planned |

**Rights rule.** Only real animals, creatures from public-domain myths, and designs that are our own. No characters owned by others, such as film monsters, game creatures or mascots, and no close look-alikes. People ship this code on their own sites under the MIT licence, so one borrowed character would put them and this repository at legal risk. Giants and pocket companions fill that space with designs nobody else owns.

**New movement.** Land and air bring two new rigs: walking legs (dinosaurs, the trench titan) and a serpent coil (sea serpent, leviathan, eastern dragon). The wing rig covers dragons, pterosaurs and the phoenix.

**Name.** The library is called Specimen, and the tag is `<specimen-scan>`. It covers real, extinct, legendary and original creatures equally.

## One file or many?

Since 1.4.0 the library is split. `specimen-scan.js` (about 9 KB compressed) holds the tag, the scanner and the shared drawing helpers. Each creature is its own file in `creatures/` (2 to 3 KB) and loads the first time a page uses it. `specimen-scan.all.js` bundles everything for bundlers and offline use; `node build.js` regenerates it. The link people paste did not change.

New creatures should share movement with existing ones (the rigs listed in `specimens-data.js`) and use the shared `skin()` helper so they match the others in detail.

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
2. **Next batch**: done in 1.1.0: moon jelly, giant siphonophore, beroe, firefly squid, vampire squid, dumbo octopus, viperfish.
   Batch 3, in 1.2.0: Atolla, crystal jelly, lion's mane, man o' war, glass octopus, barreleye, gulper eel.
   Batch 4, in 1.3.0: sea angel, blue dragon, chambered nautilus, cuttlefish, manta ray, seahorse, lanternfish.
   Dragons, in 1.5.0: western dragon (wings, fire in bursts) and eastern dragon (cloud-swimming coil, pearl). The first creatures off the sea floor.
3. **Specimen pages**, one per drawn creature.
4. **Rework** Our Story into About, and Field Notes into release notes.
5. **Everything else**, in small batches, ordered by what people ask for.

## Decisions

- Licence: MIT. Decided.
- Name: Specimen, with the tag `<specimen-scan>`. Decided. The GitHub repository still needs renaming to `specimen` before release, because the CDN link uses that name.
- Is anything missing from the tree, or in the wrong order? Open.
