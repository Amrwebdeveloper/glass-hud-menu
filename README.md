# Glass HUD Menu

A game-style main menu for the web. Glass HUD cards with chamfered corners, procedural low-poly 3D marks, a scripted intro sequence, and ambient audio.

**No 3D assets.** Every object on screen is built from primitives at runtime — no glTF, no textures, no HDRI. The whole scene is code.

Built with Next.js, React Three Fiber, drei and GSAP.

## Run it

```bash
npm install
npm run dev
```

## How it works

**One WebGL context for five scenes.** Each card renders through drei's `<View>`, which scissors a slice of a single shared canvas onto the card's slot. Five canvases would mean five contexts, and browsers evict the oldest once you pass roughly a dozen.

**Procedural geometry.** The crystal and the island are `LatheGeometry` profiles revolved a low number of times — the revolve count and the profile steps together are the facet grid. A deterministic per-vertex jitter makes them read as cut rather than machined; it seeds off the column index modulo the segment count so the lathe's duplicated seam column stays welded.

**A procedural environment.** Instead of an HDRI, the reflections come from four `<Lightformer>` panels baked once into a cube map. That is what gives the flat facets their graded values.

**The chamfer.** Two sharp corner cuts via `clip-path`. The crisp edge is an `inset 0 0 0 1px` shadow on the glass layer, because `clip-path` also clips a shadow — which a `border` cannot follow around a chamfer.

**Audio.** The music is a streamed file; the hover blip is synthesised from oscillators. The `Enter` gate exists because no browser will start audio without a user gesture, so the entrance is the gesture.

## Things that will bite you if you change them

- **`<View>` outside a `<Canvas>` ignores its `track` prop.** It renders its own element and tracks that. Style the `View` itself; `track` only works inside a canvas.
- **A fractional `opacity` on any ancestor of a `backdrop-filter` element makes it a backdrop root**, and the blur then has nothing to sample. The card reveal drops its inline opacity on completion for this reason.
- **The shared canvas cannot interleave with per-card layers if a card is a stacking context.** A leftover `transform` from a tween is enough. The reveal clears it.
- **React Three Fiber writes `pointer-events: auto` inline on the canvas container.** An inline value beats any stylesheet rule, so it has to be passed through `style`.
- **The crown plate positions are derived, not chosen.** Six plates on a ring of radius R sit `2πR/6` apart; a wider plate intersects its neighbours, and its inner edge has to clear the gem's radius at the same height.

## Assets

`public/fonts/` and `public/audio/` hold the typeface and the music track used by the demo. Swap them for your own — the font is wired through `next/font/local` in `app/layout.tsx`, and the track path is the `TRACK` constant in `lib/audio.ts`.

## Licence

No licence file yet. Add one before reusing this in your own work.
