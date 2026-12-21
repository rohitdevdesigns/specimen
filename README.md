# Specimen

Animated creatures you can paste into any website. One file, no dependencies, MIT licensed.

https://rohitdevdesigns.github.io/specimen/

## Use it

```html
<script src="https://cdn.jsdelivr.net/gh/rohitdevdesigns/specimen@1/specimen-scan.js" async></script>

<specimen-scan name="medusa"></specimen-scan>
```

Size it with CSS. The background is transparent.

| Attribute | Values | What it does |
| --- | --- | --- |
| `name` | `medusa` `moon-jelly` `giant-siphonophore` `comb-jelly` `beroe` `squid` `firefly-squid` `vampire-squid` `dumbo-octopus` `anglerfish` `viperfish` | Which creature to show |
| `theme` | `dark` (default), `light` | Match it to the page behind the creature |
| `color` | Any CSS colour | Tints the creature; leave out for natural colours |
| `speed` | `0` and up, default `1` | `0` is a still picture |
| `follow` | `on` (default), `off` | Whether it leans toward the pointer |
| `background` | `sea` | Black water with drifting particles; leave out for transparent |
| `parts` | `on`, or a list such as `gonad, tentacle` | Scanner tags on body parts: three in turn, or the ones you list. The part nearest the pointer locks on |
| `position` | `on` | Live x and y on each tag and beside the pointer |
| `label` | Text | Description for screen readers; without it the creature is decoration |

`Specimen.parts('medusa')` lists a creature's part names. Scanner colours and font: `--hud-color`, `--hud-accent`, `--hud-font` in CSS.

From JavaScript: `Specimen.add('#hero', { name: 'squid', speed: 0.5 })`.

In React, copy `specimen-scan.js` into your project, `import './specimen-scan.js'`, then use `<specimen-scan name="medusa" />`. In Next.js, add `'use client'` to that component.

## Work on this site

It is plain HTML, CSS and JavaScript with no build step. Serve the folder with `python3 -m http.server 8000`.

- `specimen-scan.js`: the library people copy, and the only place creatures are drawn
- `specimens-data.js`: the specimen tree
- `test/embed.html`, `test/react.html`: the library on plain pages, without this site's styles

To publish library changes, merge to `main` and tag a new version, such as `v1.0.1`. The CDN link above follows the newest `v1` tag.

## Licence

[MIT](LICENSE)
