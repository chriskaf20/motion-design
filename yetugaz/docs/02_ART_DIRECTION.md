# 02 — Art direction (Gate A)

Styleframes: `../styleframes/SF01.png` … `SF12.png` (1920×1080 PNG), rendered from the same Remotion components that will be animated (`src/scenes/Sxx.tsx`). Contact sheet: `../styleframes/contact_sheet.jpg`.

## Two worlds
| | Problem (0:00–0:06) | Solution (0:06–0:30) |
|---|---|---|
| Light | Night, single practical source (embers, coil, blue flame) | Warm daylight, soft window light, paper stage |
| Palette | Near-black, ember orange, cold blue | Paper #F4F1EC, ink, YetuGaz red |
| Imagery | Full-bleed photoreal plates (G1–G3) | Official logo, official 3D model, official product photo, real website on real-looking devices |
| Type | White, heavy italic, red « ? » | Ink, heavy italic, red highlight bars |
| Texture | Grain 9 %, deep vignette | Grain 6 %, soft vignette |

The cut from world 1 to world 2 happens at 0:06 on the search bar. The red satin ribbon (G7) is the bridge: it never appears in the problem world.

## Typography system
- **Headlines:** Plus Jakarta Sans ExtraBold Italic, tracking −2.5 %, tilted −3° to −4° (the V12 dynamism). One key word per headline sits on a **skewed red highlight bar** (−10° skew, red gradient #D81C1E→#C8181A→#A61315).
- **Questions:** the « ? » is red, preceded by a narrow no-break space (French typography).
- **Labels:** JetBrains Mono SemiBold, caps, tracking 16 %: the production site's spec-label voice.
- **Body (chips, bubble, checklist):** Plus Jakarta Sans 500/700, upright.
- Minimum on-screen size: 18 px mono labels and 28 px body. Headlines are 78–168 px.

## Layout
- 12-column grid, 96 px margins (title safe), 8 px base.
- Problem scenes put type opposite the light source. Solution scenes put type top-left or left, with the product on the right (reading order: claim, then proof).

## Surfaces
- Frosted-glass cards (white 96→82 %, hairline highlight, layered warm shadow, 28–64 px radii). They appear only on the light half.
- No UI chrome is copied from any third-party app. The order bubble is neutral and labelled « VOTRE MESSAGE ».

## Per-frame notes
| SF | Time | Notes |
|---|---|---|
| 01 | 0:00 | Charcoal brazier, smoke drifting upward. « Fatigué ? » right, red brush underline. |
| 02 | 0:02 | Electric coil glowing red; the colour rhymes with the coming brand red. « Marre des plaques ? » |
| 03 | 0:04 | Blue flame dying (animated: it gutters and goes out). Custom crossed-flame icon. |
| 04 | 0:06 | Search bar on paper. This is the only character-by-character typing in the film. 3 suggestion chips with custom icons. |
| 05 | 0:09 | Official lockup **with** slogan « La flamme de chez nous », light rays, « La solution est là ! ». |
| 06 | 0:12 | Official GLB cylinders (6 / 12 / 35 kg, true relative scale) on plinths in a real-looking room; real-time shadows and reflections. |
| 07 | 0:16 | Official site photo « Pack 12 kg · réchaud 3 feux », checklist Réchaud / Tuyau / Détendeur / Accessoires. |
| 08 | 0:19 | Delivery at the door, official white logo composited on the polo. |
| 09 | 0:22 | Real mobile site (kits page, prices hidden) on a phone; 4 service tiles; the site's pre-filled order message. |
| 10 | 0:25 | Real desktop + mobile site, URL in red, generic cursor. |
| 11 | 0:27 | Rapide / Fiable / Sécurisé. Sub-lines use verified claims only. |
| 12 | 0:29 | Logo (no slogan, no ®), « Votre gaz, partout, chez vous. », yetugaz.com · phone. |

## Motion intent (for Phase 4, after approval)
- Easing: enter `cubic-bezier(.16,1,.3,1)`, exit `(.7,0,.84,1)`, camera `(.65,0,.35,1)`; springs only for landings (UI chips, tiles).
- Headlines reveal **word by word** through a masked wipe, and the highlight bar draws left→right under the key word.
- Plates get 2.5D parallax (Veo image-to-video for G1–G3; depth-separated push-ins elsewhere). The 3D cylinders get a slow orbital dolly with real-time motion blur.
- Ribbon wipes carry the transitions from 0:06 onward.
