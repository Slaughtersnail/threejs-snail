# A snail for three.js

![The snail on yellow ground](preview.jpg)

One mesh, drawn as a distance field in the fragment shader. No model file, no textures. The shell is a right-handed screw with 4.5 whorls, modelled after photographs of *Helix pomatia*. It crawls, it casts a shadow and it pulls its feelers in when you scare it.

```js
import { Snail } from './src/Snail.js';

const snail = new Snail({ crawl: 0.02, tint: '#ffe0c0' });
scene.add(snail);

// every frame
snail.update(dt); // seconds since the last frame

// when somebody touches it
snail.scare();
```

`Snail.js` imports `three` by name. Without a bundler, add an import map as in `index.html`.

## Try it

Serve the folder and open `index.html`, for example with `npx serve` or `python3 -m http.server`. Everything it needs is in the folder.

## Options

| Option | Default | What it does |
|---|---|---|
| `light` | `[-0.4, 0.8, 0.55]` | Direction to the light, in world space |
| `sun`, `sky` | `1.2`, `0.42` | Strength of the direct and the soft light |
| `shadow` | `0.6` | Ground shadow, `0` turns it off |
| `tint` | `#ffffff` | Colours the shell |
| `crawl` | `0.02` | Speed in units per second |

The snail is about 0.66 units long and stands on y = 0. Move, turn and scale it like any other mesh.

Using your own shader? `src/snail.glsl.js` holds the plain GLSL functions, without three.js.

## Good to know

- It writes depth, so other objects can stand in front of it and behind it.
- It has its own light and does not react to three.js lights.
- Cost grows with the pixels it covers. Lower the pixel ratio if it fills the screen on a phone.
- It needs a perspective camera and WebGL 2.

## Who made it

Idea and art direction: Tobias Kriete. Code: written by Claude, an AI, under his direction.
The snail also lives in our other three.js effects: [advertk.com/demos](https://advertk.com/demos/)

MIT licence, see `LICENSE`. three.js has its own MIT licence, see `vendor/THREE-LICENSE.txt`.
