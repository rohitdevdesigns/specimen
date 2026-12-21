# Sea creatures for your website

Animated underwater creatures you can paste into any website. One file, no dependencies, MIT licensed.

https://rohitdevdesigns.github.io/the-super-website/

## Use it

```html
<script src="https://cdn.jsdelivr.net/gh/rohitdevdesigns/the-super-website@1/sea-creatures.js" async></script>

<sea-creature name="medusa"></sea-creature>
```

Size it with CSS. The background is transparent.

| Attribute | Values | What it does |
| --- | --- | --- |
| `name` | `medusa` `squid` `comb-jelly` `anglerfish` | Which creature to show |
| `theme` | `dark` (default), `light` | Match it to the page behind the creature |
| `color` | Any CSS colour | Tints the creature; leave out for natural colours |
| `speed` | `0` and up, default `1` | `0` is a still picture |
| `follow` | `on` (default), `off` | Whether it leans toward the pointer |
| `parts` | `on`, or a list such as `gonad, tentacle` | Names body parts: three at a time in turn, or the ones you list |
| `position` | `on` | Frames the creature and shows live x and y in pixels |
| `label` | Text | Description for screen readers; without it the creature is decoration |

`SeaCreatures.parts('medusa')` lists a creature's part names. Labels use the page's text colour.

From JavaScript: `SeaCreatures.add('#hero', { name: 'squid', speed: 0.5 })`.

In React, copy `sea-creatures.js` into your project, `import './sea-creatures.js'`, then use `<sea-creature name="medusa" />`. In Next.js, add `'use client'` to that component.

## Work on this site

It is plain HTML, CSS and JavaScript with no build step. Serve the folder with `python3 -m http.server 8000`.

- `sea-creatures.js`: the library people copy, and the only place creatures are drawn
- `specimens-data.js`: the specimen tree
- `test/embed.html`, `test/react.html`: the library on plain pages, without this site's styles

To publish library changes, merge to `main` and tag a new version, such as `v1.0.1`. The CDN link above follows the newest `v1` tag.

## Licence

[MIT](LICENSE)
