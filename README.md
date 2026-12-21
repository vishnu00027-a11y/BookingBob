# BookingBob — homepage

> You run the business. Bob builds the tech.

An interactive, character-driven homepage: Bob, a 3D builder, walks across a "dusk on the job site" world
and builds websites, booking, AI assistants and automation as you scroll.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Visual direction

- **Palette:** warm graphite base (`#171311`, `#1F1A17`) under a golden-hour sky, no blues; safety orange `#FF7A2F` as the primary
  accent (CTAs, headline highlights, active states); site green `#3CCF86` as the secondary accent (progress,
  success, selected toggles, kickers); yellow `#FFC629` only as a rare spark; cream `#FFF6E3` for paper.
- **Type:** Bricolage Grotesque (display), Geist (body) and Instrument Serif italic for editorial accents, all from Google Fonts.
- **UI effects:** plain-CSS ports of [Magic UI](https://magicui.design) (MIT) in `src/components/magic.tsx`: Shimmer
  Button, Interactive Hover Button, Border Beam, Magic Card spotlight, Animated Shiny Text and Marquee.
- **Motifs:** caution tape, blueprint grids and line drawings, measuring-tape progress, a site job board,
  work-order tickets, and a real 3D job site at sunset (cranes, a rising steel frame, a small town, a shop).
- **Bob:** the friendly veteran builder, modelled on the reference art: full grey beard and handlebar
  moustache, bushy grey brows, round black glasses, a big round nose and ears, a yellow hard hat with a
  label and side clips, a mustard short-sleeve shirt with brown cuffs, brown suspenders with metal clips,
  charcoal twill overalls with knee patches and rolled cream cuffs, brown work boots, a leather tool pouch
  and an orange clipboard he holds in both hands (actions use one hand, the other keeps the board).
- **Small screens:** each section reserves an invisible `.bob-zone` slot (`src/components/BobZone.tsx`), and
  on viewports under 820px the 3D director frames Bob into the visible slot every frame. Phone layouts are
  composed around Bob instead of shrinking the desktop layout. The speech bubble is placed beside Bob and
  clamped inside the viewport.

## Architecture

```
src/
  App.tsx              Lenis smooth scroll + GSAP ScrollTrigger; tells the 3D director which chapter is active;
                       context hooks (scroll speed, button hover glances, form focus/typing)
  lib/store.ts         shared mutable "director" state (read every frame by 3D, written by DOM) + speech bubble
  three/Stage.tsx      fixed full-screen R3F canvas (lazy-loaded): shadowed sunset lighting, follow camera
                       with per-chapter framing, Bob walking between spots, idle-behaviour scheduler,
                       context reactions, click reactions, speech-bubble anchoring
  three/World.tsx      the job site: shader sky with sun-lit procedural clouds, flapping bird flocks, fog,
                       ground, fence, tower cranes, building under construction, town, the finished shop,
                       and the two build yards where modules drop onto pads
  three/Bob.tsx        procedural Bob rig: face rig (lids, irises, brows, mouth), 12 poses, additive layers
  three/Props.tsx      instanced helpers, shared materials, site props and the 4 buildable modules
  three/textures.ts    canvas-generated textures (plaid, badges, dirt, concrete, netting, signs, pads…)
  components/          Hero, Tape, Services (sticky build sequence), Process (self-drawing blueprint),
                       Builder (site job board), Contact (form + celebration), Nav, Sky (fallback + shade), Footer
```

**One world, one camera.** Bob stands in a single 3D site laid out along x (hero 0, services 22,
process 40, builder/contact 58). Each chapter defines a framing (`DESKTOP` / `MOBILE` in `Stage.tsx`): where
Bob's middle sits on screen (`nx`, `ny`), how much of the screen height he fills (`frac`), camera pitch, his
facing and default animation. The camera is solved from that every frame, so Bob and the set always share
perspective, light and shadows. When the chapter changes, Bob walks or jogs to the next spot.

**Bob feels alive:** each animation (`idle`, `walk`, `wave`, `work`, `point`, `celebrate`, `thumbsUp`, `think`,
`checkWatch`, `adjustHat`, `stretch`, `lookAround`) is a function of time returning joint and face targets; the
rig damps toward them. On top: blinking (with doubles), eye saccades, head/eye look-at (pointer, or a UI
element he's glancing at), a startled look on fast scroll, a delighted look when hovered, nods while you type,
and a "thinking" pose while the form has focus. When nothing's happening he picks a small idle behaviour.

## Next steps

- Optionally swap the procedural Bob for a rigged GLB (Blender/Mixamo) using the same `Anim` names. The pose system can
  stay as the fallback or be replaced with `useAnimations` + crossfades.
- Wire the contact form (`Contact.tsx` `onSubmit`) to the real lead endpoint / scheduling tool.
- Pages: Services detail, Our Work, Pricing, About.
