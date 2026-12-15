# YetuGaz — 30 s Commercial · Production Plan (v0.2, awaiting START)

Atlas Africa Group · Client: YetuGaz (Sky Lu SARL, Lubumbashi & Kolwezi, DRC)
Spec: 1920 × 1080 native · 60 fps · 30 s (1 800 frames) · 16:9 · French · no voice-over yet

---

## PHASE 0 — Environment audit (done 2026-12-15)

### 0.1 Repository

| Item | Finding |
|---|---|
| Repo `chriskaf20/motion-design`, branch `claude/yetugaz-commercial-video-wwxf4t` | Clean working tree |
| Existing content | **Another client's project**: EASY FLY travel ad (HTML + GSAP, 1080×1920 vertical, 30 fps, 35 s), rendered `out/easyfly-pub-35s.mp4` |
| YetuGaz material in repo | **None.** No storyboard, no reference videos, no logo, no product photos, no audio |
| Decision | Build YetuGaz as a separate Remotion project in `yetugaz/`. EASY FLY files are left untouched |

### 0.2 Software

| Tool | Status |
|---|---|
| Node 22.23, npm 10.9, pnpm 10.28, bun 1.4 | Available |
| **Remotion 4.0.550** (npm registry reachable) | Available, not installed yet |
| Official Remotion Agent Skills | Loaded (create, markup, transitions, motion-blur, audio/sfx, render, license) |
| FFmpeg / FFprobe 6.1.1 | Available |
| ImageMagick 6.9, Python 3.13 | Available |
| Chromium + Playwright | Pre-installed (render engine, website capture) |
| **Adobe After Effects** | **Not available.** Linux cloud container, no aerender |
| **Blender** | **Not available** (not installed) |
| GPU | **None.** 4 CPU cores, 15 GB RAM. 60 fps renders are CPU-only. Expect about 15–40 min per full 1 800-frame render |
| SoX | Not installed (FFmpeg covers mixing and loudness) |

**Consequence:** everything AE/Blender would normally do (2.5D parallax, depth of field, track mattes, motion blur, light wraps, grain) is done in Remotion with real photographic layers. I will not model 3D cylinders: that would invent the product. Product shots use official photographs only.

### 0.3 Network and generative services

| Service | Status |
|---|---|
| **yetugaz-eight.vercel.app (production site)** | **Allowed** (environment updated). React + Three.js single-page app, fully audited with Chromium |
| yetugaz.com | Allowed. Still serves the **old WordPress site**, which is not the production one |
| Behance, Pinterest, Vimeo, Dribbble, Motionographer, Freesound | **Blocked** by the environment's network policy. Research is limited to web search results unless you allow these hosts |
| ElevenLabs (full connector) | **Available**, Starter plan, about **17 600 credits left** this cycle. It offers image generation (Nano Banana Pro, GPT Image, Seedream, FLUX), video generation (Veo 3.1, Kling, Seedance), SFX v3 and Music v2.5. Every generation spends your credits |
| Higgsfield | Connected, but **0.41 credits**: effectively no generation. Its Epidemic Sound SFX catalogue search works (charcoal crackle results found). Download and licence terms are unverified |
| Gemini API key (from the earlier voice-over work) | The key refuses model listing (`API_KEY_SERVICE_BLOCKED`). Not counted on for images |
| HyperFrames, Canva, FLORA | Connected, not needed for this pipeline |

### 0.4 Asset inventory

#### A. Production site (yetugaz-eight.vercel.app): primary source

| Asset | Size | Usable for |
|---|---|---|
| **3D model `bonbonnes-yetugaz.glb`**: 6 kg (with burner head and pot support), 12 kg, 35 kg as named meshes (body, collar, valve, handwheel, foot ring, logo zone). Blender export, 18 k vertices, materials: red paint with clearcoat, brass, black plastic, black iron. No textures: the logo is applied as a decal by the site | 700 KB | **Real 3D product choreography in Remotion (`@remotion/three`)**: orbit, rack focus, valve close-ups, exploded collar. Logo decal from the official PNG |
| Logos: red, red + slogan, white, white + slogan (PNG, transparent) | 2560 × 1268 | Reveal, end card |
| Flame favicon (PNG) | 512 × 512 | Flame-mark transitions (vector still preferred) |
| Kit visuals: Kit 6 kg, Pack 12 kg 2 plaques, Pack 12 kg 3 plaques, Pack Pro 35 kg (JPG, studio on warm grey) | 1200 × 896 | Kit scene. ⚠ These look like **AI renders**: see 0.5 on lockup consistency |
| Full-page captures of every section at 1920 px (hero, safety, formats, kits, delivery map, FAQ, footer) | 13 frames | Website/ordering scene, design reference |

#### B. Old WordPress site (yetugaz.com): secondary

| Asset | Size | Usable for |
|---|---|---|
| Logo, red with slogan « LA FLAMME DE CHEZ NOUS » (PNG, transparent) | 2560 × 1268 | End card, reveal. OK at 1080p |
| Logo, white with slogan (PNG, transparent) | 3508 × 1738 | Reveal on red or dark. OK |
| Flame mark / favicon (PNG) | 512 × 512 | Animated mark, transitions. **A vector (SVG/AI) is needed** for large scales and mask work |
| Product group shot, 3 cylinders on dark studio floor (WebP) | 1537 × 1023 | Style reference. **Too small for full-frame 1080p hero use** (about 0.8× upscale needed, plus compression) |
| Product cutout, 3 cylinders, transparent (PNG) | 634 × 543 | **Too small.** Usable only at about 1/3 of frame height |
| Kit visuals: 6 kg kit, 12 kg 2-burner kit, 12 kg 3-burner kit, Kolwezi variant (WebP) | 534 × 634 | **Promotional composites** (baked-in swooshes, "Kolwezi" pin, partner logo). Not clean product photos, too small |
| Partner logos ×5, testimonial avatars | small | Not used |

Measured brand red: **#B5191C** (logo). Cylinder paint in photos: about #BA0201–#D3141B. Site palette: near-black #140609 / #290F12, blush #FFEDE6, slate #1F2937. Site fonts: Inter, Plus Jakarta Sans.

### 0.5 Verified facts vs. brief (source: production site, 2026-12-15)

| Brief element | Production-site evidence | Status |
|---|---|---|
| Slogan « La flamme de chez nous » | Hero, marquee, footer | ✅ |
| Lubumbashi & Kolwezi | Everywhere, with per-city pricing | ✅ |
| 6 / 12 / **35 kg** | « YG-06 / YG-12 / YG-35 », « Format Pro 35 kg » | ✅ |
| Kits and accessories | Kit 6 kg ($46): burner and cast-iron pot support included · Pack 12 kg 2 plaques ($90) · 3 plaques ($110 LSH / $115 KWZ) · Pack Pro 35 kg ($145): high-flow regulator with gauge, braided steel hose | ✅ |
| **Refill** | « Recharge seule $27 USD » (12 kg), « Recharge disponible dans 25+ points de vente », « RECHARGER ICI » | ✅ |
| **Home delivery** | « Livrée chez vous, disponible partout », « livraison express à domicile », 30–45 min (Lubumbashi), 35–50 min (Kolwezi) | ✅ |
| Ordering process | « Commander » → WhatsApp (+243 963 274 444) with a pre-filled message per pack. Payment on delivery: cash USD/CDF, M-Pesa, Airtel Money, Orange Money | ✅ |
| Network figures | 15 000+ ménages · 25+ points de vente · 65+ distributeurs | ✅ on site, client's own claims |
| « 150 000 T capacité de stockage » | On site | ⚠ Looks implausible (likely a placeholder). **Will not be used** |

**Product-accuracy flag: two different cylinder lockups.**
- The real photographs (old site) show white **« yetu »** with the flame-shaped *y* and « LA FLAMME DE CHEZ NOUS » underneath.
- The production site's 3D model and kit renders show **« yetu Gaz »** with the flame above, as in the main logo.
- The ad must show the lockup that is physically printed on the cylinders. Client to confirm.

**Domain flag:** production lives on `yetugaz-eight.vercel.app`, while `yetugaz.com` still shows the old WordPress site. The end card and website scene need the final public URL.

### 0.6 Missing inputs

Blocking for styleframes:
1. **Approved YetuGaz V12 storyboard.** Not found anywhere on the machine.
2. **Reference videos.** None present.

Needed before product scenes are final:
3. **Which cylinder lockup is real** (« yetu » + slogan vs « yetu Gaz »). Ideally also one real high-res photo per size, to validate the 3D model's proportions and paint.
4. **Public URL** to show on screen (yetugaz.com once it points to the new site, or another domain).
5. Vector logo (SVG/AI/PDF). The PNGs are usable meanwhile.
6. Delivery imagery: a real photo of YetuGaz delivery (rider, vehicle, uniform), if one exists. Otherwise the delivery is told through the map, pins and time badges. No invented branded vehicle or uniform.

### 0.7 Licensing notes

- **Remotion** is free only for organisations of **up to 3 people**. If Atlas Africa Group is larger, a Remotion company licence is needed for client work.
- **ElevenLabs Music/SFX** commercial-use terms depend on plan tier. I will check the Starter terms before using generated music in a paid ad, or you can supply a licensed track (e.g. Artlist / Epidemic subscription).
- Generated images and video (Veo / Nano Banana etc.) are used only for generic, unbranded context: charcoal, an electric plate, a kitchen. Never for YetuGaz products.

---

## PHASE 1 — Creative research (after START)

Since the reference sites are blocked, research runs on web search results and published case studies. I will not copy any identity. Output is `docs/01_RESEARCH.md`, a written mood board of principles. Focus areas:

- FMCG / energy commercials with problem → solution structure (rhythm of 2 s pain beats → hard pivot)
- Product hero lighting on red glossy objects: rim light, controlled specular, dark seamless floor
- Search-UI storytelling: cursor, caret, character typing, micro-interactions
- Afro-electronic commercial scoring: amapiano log drum, Afro-house percussion, space left for VO
- Kinetic type systems with heavy geometric sans and mask reveals

---

## PHASE 2 — Art direction (proposal, to be reconciled with the V12 storyboard)

### Concept: « De la galère à la flamme »

Act I (0–9 s) is cold, smoky and desaturated: everyday cooking pain. Act II (9–30 s) is the warm YetuGaz world: deep near-black stage, glossy red cylinders, the flame mark as the recurring transition device. Act II borrows the **production site's language**: warm paper and ink stages, red accents, mono spec labels, giant « yetu Gaz » wordmark. Ad and website then read as one brand. **The flame is the through-line**: the dying blue gas flame at 5 s is reborn as the YetuGaz flame mark at 9 s (match cut).

### Colour system

| Token | Hex | Use |
|---|---|---|
| `brand.red` | #C8181A | Production-site red: type accents, CTA, wipes |
| `brand.redDeep` | #A61315 | Pressed/shadow red (site) |
| `logo.red` | #B5191C | Official logo artwork only (never recoloured) |
| `ink` | #0F0F0F | Dark stage, type on paper (site) |
| `ink.2` | #161514 | Dark gradients (site) |
| `paper` | #F4F1EC | Warm light stage, Act II panels (site) |
| `paper.2` | #EAE7E1 / #D6D0C6 | Cards, hairlines (site) |
| `stone` | #847D74 / #57534E | Secondary text, mono labels (site) |
| `brass` | #B59247 | Valve and technical accents (site) |
| `white` | #FFFFFF | Type on red and dark |
| `flame.blue` | #3D7BFF → #9BC4FF | Real LPG flame (Act I and the match cut) |
| `ember` | #FF7A1A → #FFC247 | Charcoal glow, warm accents (sparingly) |
| Act I grade | desaturated −40 %, cool shadows, lifted blacks | Problem scenes |

### Typography

- Display: **Plus Jakarta Sans ExtraBold/Bold**, tight tracking (−3 %), exactly as on the production site (OFL).
- Technical labels: **JetBrains Mono** 500 caps, +8 % tracking, as the site's spec labels (« YG-12 · 12.0 KG · 30 BAR »). This is the ad's "engineering" voice.
- Search UI: Plus Jakarta Sans 500.
- Logo is never retyped: always the official artwork.
- Minimum on-screen size 44 px for secondary text and ≥ 96 px for headline words. Safe area 96 px horizontal, 64 px vertical (title-safe 90 %).

### Grid and spacing

12-column grid, 96 px margins, 24 px gutters, 8 px spacing base. Headlines on the left third or centred only at the reveal and end card. Products sit on a consistent floor line at y = 860.

### Lighting

Key light from top-left (45°), cool rim from back-right, red bounce on the floor. This matches the official group photo, so photographed cylinders composite believably. Soft contact shadows and floor reflections are made from the photos themselves (flipped, faded, blurred), never drawn shapes.

### Animation language

- Easing: custom cubic-béziers. `enter = (0.16, 1, 0.3, 1)`, `exit = (0.7, 0, 0.84, 0)`, `camera = (0.65, 0, 0.35, 1)`, overshoot spring (damping 14, mass 0.6) only on product landings and the logo.
- Text: word or group reveals through masks (y + 105 %, 6–8 frame stagger). Character typing **only** in the search bar.
- Motion blur on every fast move (trail / camera motion blur, 180° shutter).
- Transitions (all different): smoke wipe, power-cut glitch to black, flame-out match cut, search-result "click" push, flame-mark iris wipe, product parallax dolly, kit "unpack" split, map pin to website zoom, phone-UI to logo lock-up.

### Audio identity

Afro-electronic, 112–118 BPM, log-drum bass, shakers, a muted marimba/kalimba motif. **Sonic logo**: a gas-ignition "tick-whoomp" followed by a 3-note kalimba motif on the logo at 27.5 s.

### Styleframes

10 stills, one per scene, rendered by Remotion `<Still>` at 1920 × 1080 PNG into `yetugaz/out/styleframes/`. These go to you for approval **before any animation**.

---

## PHASE 3 — Scene breakdown (60 fps frame ranges)

| # | Time | Frames | Visual | On-screen copy (FR, word/group reveals) | Key motion | Transition out |
|---|---|---|---|---|---|---|
| S1 | 0–2 s | 0–119 | Photoreal charcoal brazier (*mbaula*) close-up, glowing embers, rising smoke; a hand waving a piece of cardboard | « Le charbon ? » … « Fumée. Attente. » | Slow push-in, smoke parallax layers, embers flicker | Smoke fills frame → wipe |
| S2 | 2–4 s | 120–239 | Electric hot-plate coil glowing, then a power cut: coil fades from orange to dull grey, room light drops | « L'électricité ? » … « Coupée. » | Handheld micro-shake, 2-frame flicker | Cut to black (power-cut) |
| S3 | 4–6 s | 240–359 | Gas burner, blue flame sputters and dies; a hand shakes an empty cylinder (unbranded) | « Plus de gaz ? » | Macro on flame, dolly-in, flame-out | **Match cut**: last flame tip → caret / search glow |
| S4 | 6–9 s | 360–539 | Original premium search interface (not Google, not any real engine), glass panel on dark | Typed: **« Où puis-je trouver du gaz livré à domicile ? »** (character by character, ~2 chars/frame-group with human rhythm) | Caret blink, typing, press Enter, ripple | Enter press → flame-mark burst |
| S5 | 9–12 s | 540–719 | YetuGaz flame mark ignites, logo lock-up, red light floods the stage | « La flamme de chez nous. » | Flame mask reveal, light sweep, overshoot | Iris wipe through flame mark |
| S6 | 12–16 s | 720–959 | **Official 3D model** (GLB): 6, 12 and 35 kg land one by one, real 3D camera orbit with clearcoat reflections, mono spec labels (YG-06 / YG-12 / YG-35) | « 6 kg » « 12 kg » « 35 kg » + « Un format pour chaque foyer. » | 3D dolly/orbit, overshoot landings, DOF rack to the brass valve | Camera slides right into kit |
| S7 | 16–20 s | 960–1199 | Kit "unpacks": régulateur, collier, tuyau, réchaud 2/3 plaques, brûleur, support marmite | « Des kits pour chaque besoin. » | Exploded-view parallax, components fan out | Components collapse into a location pin |
| S8 | 20–24 s | 1200–1439 | Refill and delivery: stylised network map in the site's style (LSH-01…08 relay points), time badges, refill price chip | « Recharge » « Livraison express » · « 25+ points de vente » · « Lubumbashi · Kolwezi » | Pins drop with stagger, map parallax | Pin zooms into browser |
| S9 | 24–27 s | 1440–1619 | **Live production site** captured at 1920 px (hero → Kits), cursor taps « Commander ce pack » → pre-filled order message bubble → « Paiement à la livraison · Mobile Money » | « Commandez en un clic. » + public URL (⚠ to confirm) | Device-free floating browser, scroll, click ripple | Browser collapses into logo |
| S10 | 27–30 s | 1620–1799 | End card on ink, echoing the site footer: official logo, slogan, CTA, WhatsApp number | « Commandez sur [URL] » · « WhatsApp +243 963 274 444 » | Logo settles, flame flicker loop, sonic logo | Hold to black at 29.9 s |

---

## PHASE 4 — Motion system (Remotion components)

```
yetugaz/
  src/
    Root.tsx                   — compositions: YetuGaz30 + one per scene + Styleframe stills
    brand/tokens.ts            — colours, type scale, grid, timings (frames @60)
    brand/easing.ts            — custom béziers and spring presets
    components/
      KineticWords.tsx         — word/group masked reveals (no per-char)
      TypeOnSearch.tsx         — the only character-typing component
      MaskReveal.tsx           — shape/flame mattes (track-matte equivalent)
      ParallaxStage.tsx        — 2.5D layer camera with per-layer depth and DOF blur
      ProductHero.tsx          — photo + reflection + contact shadow + rim sweep
      LightSweep.tsx, Grain.tsx, Vignette.tsx, SmokeLayer.tsx (video/photo based)
      FlameMark.tsx            — official mark, mask-driven ignition
      TransitionPresets.tsx    — custom TransitionSeries presentations
    scenes/S01Charcoal.tsx … S10EndCard.tsx
  public/assets/{brand,products,generated,web,audio/{music,sfx}}
  docs/ 01_RESEARCH · 02_ART_DIRECTION · 03_ASSET_INVENTORY · 04_AUDIO_CUE_SHEET · 05_PROMPTS · QC_REPORT · CHANGELOG
```

Deterministic: everything is driven by `useCurrentFrame()`, with no `Math.random` (seeded `random()` only) and no CSS animations. Each scene is its own composition, so it can be previewed and rendered alone.

---

## PHASE 5 — Assets to generate (generic context only; prompts in `docs/05_PROMPTS.md`)

| ID | Asset | Tool (proposed) | Notes |
|---|---|---|---|
| G1 | Charcoal brazier close-up, embers and smoke, 16:9, 8 s | Veo 3.1 (video) or Nano Banana Pro still + parallax | Congolese home courtyard context, no faces needed |
| G2 | Electric 2-plate hot plate, coil glowing → dying | Veo 3.1 or 2 stills (hot/cold) with a crossfade | Unbranded appliance |
| G3 | Gas burner blue flame sputtering out | Veo 3.1 | Unbranded burner, dark kitchen |
| G4 | Hand shaking an empty unbranded cylinder | Optional, depends on V12 storyboard | |
| G5 | Smoke/ember plates on black for compositing | SFX-style generated video or still layers | |
| — | Products, logo, kits, website | **Official only**, never generated | |

Example prompt (G1): *"Photorealistic macro, cinematic 16:9: a traditional round metal charcoal brazier (mbaula) in a Lubumbashi home courtyard at dusk, glowing orange embers, thick grey smoke curling upward and drifting toward camera, shallow depth of field, 50 mm, f/2, warm ember key light, cool ambient, slow push-in, no people faces, no text, no logos."*

The production-site 3D model replaces any need to generate products. Before generating, I'll give you an estimate of how many ElevenLabs credits it will use and wait for your OK.

---

## PHASE 6 — Sound design (draft cue sheet; final timings locked after animatic)

| TC | Frame | Cue | Source |
|---|---|---|---|
| 00:00.00 | 0 | Charcoal crackle bed in, smoke whoosh | SFX (generated / licensed) |
| 00:00.20 | 12 | Music: sparse filtered percussion intro (tension) | Music |
| 00:02.00 | 120 | Electric hum → **power-down** "thunk + whine" | SFX |
| 00:03.40 | 204 | Room-tone drop, silence beat | — |
| 00:04.00 | 240 | Gas hiss, flame sputter, **extinction puff** | SFX |
| 00:05.80 | 348 | Reverse riser into UI | SFX |
| 00:06.20–08.60 | 372–516 | Soft keyboard typing (sync to each character) | SFX (multiple takes, no repeats) |
| 00:08.70 | 522 | Enter click + UI ping (warm, not a beep) | SFX |
| 00:09.00 | 540 | **Ignition "tick-whoomp" + bass impact. Full beat drops** | SFX + Music |
| 00:12.00 / 13.2 / 14.4 | 720 / 792 / 864 | Product landing hits ×3 (pitched up) | SFX |
| 00:16.00 | 960 | Whoosh + metallic kit clicks (regulator, clamp) | SFX |
| 00:20.00 | 1200 | Map pin drops (soft wooden taps on beat) | SFX |
| 00:24.00 | 1440 | UI scroll swish, tap on « Commandez » | SFX |
| 00:26.70 | 1602 | Riser into end card | SFX |
| 00:27.50 | 1650 | **Sonic logo**: ignition + 3-note kalimba | SFX/Music |
| 00:29.60 | 1776 | Music button ending, tail to 30.0 s | Music |

Mix: music sits −6 dB under SFX peaks, with a 1–4 kHz dip reserved for the future VO. Delivery at −16 LUFS integrated / −1 dBTP (web/social). A −23 LUFS (EBU R128 broadcast) version is available on request. Stems: music-only, SFX-only, full mix.

---

## PHASE 7–8 — Workflow and approval gates

1. **START** → set up `yetugaz/` Remotion project, brand tokens, import official assets. Research doc.
2. **Gate A: Styleframes.** 10 PNGs + art-direction doc → your approval.
3. Asset generation (credit estimate → your OK) → asset inventory updated.
4. Scene-by-scene animation. Each scene gets a 60 fps preview MP4 and 3 QC stills (in/mid/out), checked at 100 %.
5. **Gate B: Animatic/scene approvals.**
6. Music and SFX generation/licensing, mix, cue sheet locked to frames.
7. Full render (H.264 high profile, 1920×1080p60, yuv420p, ~40 Mb/s) + music-only WAV + SFX-only WAV + mix WAV.
8. QC report (typography, brand, product accuracy, colour, clipping/true peak, artefacts, continuity) compared against V12. Version history in `CHANGELOG.md` and git tags (v0.1 styleframes, v0.2 animatic, v1.0 delivery).

Nothing is called production-ready until step 8 passes.

---

## Decisions needed with START

1. Upload the **V12 storyboard** and **reference videos**. I won't do styleframes without the storyboard.
2. Confirm **which lockup is printed on the cylinders** (« yetu » + slogan vs « yetu Gaz »).
3. Confirm the **public URL** for the end card (`yetugaz.com` once switched, or another domain).
4. Approve **no prices on screen** (recommended; prices vary by city and change). Also confirm « Livraison express » without a minute figure, or with « 30–45 min » if you want the promise.
5. Approve spending **ElevenLabs credits** on G1–G3 (charcoal, electric plate, gas flame-out) and on music/SFX, or supply licensed music.
6. Confirm the S9 order hand-off uses a neutral message bubble, not a recreated WhatsApp interface.
7. Confirm the Remotion licence situation for Atlas Africa Group.
