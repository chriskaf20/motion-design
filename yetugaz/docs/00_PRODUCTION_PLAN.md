# YetuGaz — 30 s Commercial · Production Plan (v0.3, awaiting START)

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

## Client decisions (2026-12-15)

| Topic | Decision |
|---|---|
| Cylinder lockup | **« yetu Gaz » with the flame**, as on the production site and the main logo |
| On-screen URL | **yetugaz.com** |
| Prices | **None on screen** |
| « 150 000 T » storage claim | Not used |
| ElevenLabs credits | Approved for generated plates, music and SFX |
| Voice-over | Later. The client may supply a voice to clone (written consent from the voice owner required) |
| Order hand-off | Neutral message bubble, no recreated WhatsApp UI |
| Remotion licence | Confirmed by client. Add the company licence key to `remotion.config.ts` if one exists |

## V12 storyboard: reconciliation

The storyboard is saved at `yetugaz/reference/storyboard_V12.png` (12 panels, 1672 × 941). It is the primary visual reference, so **its 12-beat timing replaces the 10-beat brief timing**. Every brief beat is still covered.

Storyboard look: bold heavy *italic* headlines with a red highlight bar behind the key word, glossy white pills/cards, red ribbon sweeps entering from frame corners, warm lens glow, dark problem scenes, light brand scenes.

Execution upgrades. Same composition and intent, at agency finish:
- Headline type: **Plus Jakarta Sans ExtraBold Italic** (the storyboard's italic style, in the brand's own family). Highlight bars wipe in behind the word on a mask.
- Red ribbons become a single recurring **3D-shaded silk ribbon** element with motion blur: the transition carrier from 0:09 onward.
- Lens glow is restrained, physically placed, and never over type.

**Deviations from the storyboard frames, to respect the "no invented assets/claims" rule:**

| Panel | Storyboard shows | What I'll do instead | Why |
|---|---|---|---|
| 0:09 / 0:29 logo | Retyped « YetuGaz » in a pill with ® | **Official logo artwork** on the pill or glow. No ® unless you confirm the mark is registered | Logo must not be retyped; ® is a legal claim |
| 0:06 search | « Où trouver du gaz livré à domicile ? » | Brief's sentence **« Où puis-je trouver du gaz livré à domicile ? »**, typed character by character, then the 3 chips from the storyboard | Brief is explicit; say if you prefer the shorter storyboard version |
| 0:16 kit | « YetuGaz » printed on the stove, orange hose | Unbranded stove and the kit parts as sold (black hose, regulator, clamps), checklist « Réchaud · Tuyau · Détendeur · Accessoires » | Stove is not a YetuGaz-branded product |
| 0:19 delivery | Delivery man in a red YetuGaz polo at a customer's door | Generated photoreal doorstep scene, **polo logo composited from the official artwork**, 2.5D parallax. ⚠ Needs your confirmation that staff really wear red branded polos (else plain red polo) | Avoid inventing a uniform |
| 0:22 phone | A YetuGaz app home screen | Neutral smartphone showing the **real production site in its mobile layout**, with the 4 storyboard tiles mapped to real site sections (Commander · Recharge · Kits · Livraison), then the order message bubble | There is no YetuGaz app; I won't invent one |
| 0:29 tagline | « Votre gaz, partout, chez vous. » | Used as written (storyboard-approved), with the official logo **without** slogan to avoid two taglines. « La flamme de chez nous » appears with the logo at 0:09 | Avoid two competing taglines on one card |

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

## PHASE 3 — Scene breakdown (V12 timing, 60 fps)

| # | Time | Frames | Visual | On-screen copy (word/group reveals) | Key motion | Transition out |
|---|---|---|---|---|---|---|
| S01 | 0:00–0:02 | 0–119 | Photoreal charcoal brazier, glowing embers, smoke (generated video) | « Fatigué ? » | Slow push-in, smoke parallax, red underline swipe | Smoke wipe |
| S02 | 0:02–0:04 | 120–239 | Electric coil plate glowing red, then fading (generated) | « Marre des **plaques** ? » | Italic slam-in, highlight bar wipe, micro handheld | Power-cut flicker to dark |
| S03 | 0:04–0:06 | 240–359 | Blue gas flame sputters and dies (generated). Custom line icon: flame with a strike-through draws on | « Plus de **gaz** ? » | Icon stroke draw, flame-out | **Match cut**: last blue flame → search caret glow |
| S04 | 0:06–0:09 | 360–539 | Original premium search bar (glass/white pill, red send button) on soft light. Chips drop in after Enter | Typed: **« Où puis-je trouver du gaz livré à domicile ? »** → chips « Gaz près de chez moi · Livraison de gaz à domicile · Recharge bouteille de gaz » | Character typing (only here), send-button press, chips stagger | Send press → light burst |
| S05 | 0:09–0:12 | 540–719 | Official logo ignites from the flame mark, light rays, red ribbon sweep | « La **solution** est là ! » | Flame mask reveal, glow bloom, overshoot settle | Ribbon wipe |
| S06 | 0:12–0:16 | 720–959 | **Official 3D model**: 6 / 12 / 35 kg on a warm stage, plant and soft window light as in the storyboard, logo decal from the official art | « Des bouteilles adaptées à tous vos **besoins** » · 6 kg · 12 kg · 35 kg | 3D dolly and orbit, landings with overshoot, DOF rack | Camera pans onto kit |
| S07 | 0:16–0:19 | 960–1139 | Kit: stove (unbranded), regulator, hose, clamps | « Kits de cuisson **complets** » · ✓ Réchaud ✓ Tuyau ✓ Détendeur ✓ Accessoires | Exploded parallax, checklist ticks draw on beat | Whip pan |
| S08 | 0:19–0:22 | 1140–1319 | Doorstep delivery: rider in red polo hands a cylinder to a smiling customer (generated still + 2.5D) | « Recharge et livraison à **domicile** » | Parallax push, light wrap, type group reveals | Push into phone |
| S09 | 0:22–0:25 | 1320–1499 | Neutral phone showing the real mobile site, 4 tiles, then the order bubble | Tiles: Commander du gaz · Recharge · Kits de cuisson · Livraison | Phone tilt-in, tap ripple, bubble pops | Phone slides beside laptop |
| S10 | 0:25–0:27 | 1500–1619 | Laptop and phone (generic, unbranded) with the real production site on screen | « Commandez maintenant sur » **yetugaz.com** | Cursor glide and click, URL bar types nothing (static, readable) | Ribbon sweep |
| S11 | 0:27–0:29 | 1620–1739 | Three glossy tiles with custom line icons | « Rapide » « Fiable » « Sécurisé » | Staggered pop with overshoot, icon strokes | Tiles fold into flame |
| S12 | 0:29–0:30 | 1740–1799 | End card: official logo, tagline, yetugaz.com | « Votre gaz, partout, chez vous. » | Logo settle, flame flicker, sonic logo | Hold |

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
| G1 | Charcoal brazier: embers and smoke, 16:9, ~4 s | Veo 3.1 (video) | Dark, close-up, no people |
| G2 | Electric coil plate: glow → fade, ~4 s | Veo 3.1 | Unbranded appliance |
| G3 | Gas burner: blue flame sputters out, ~4 s | Veo 3.1 | Unbranded burner |
| G4 | Doorstep delivery: rider in red polo + customer, warm daylight | Nano Banana Pro still (2.5D separated into layers) | Logo composited from official art. Needs uniform confirmation |
| G5 | Generic laptop and smartphone at storyboard angles, blank screens | Nano Banana Pro / GPT Image stills | Screens replaced with real site captures (corner-pin) |
| G6 | Warm studio stage plate (paper wall, plant, window light) for S06–S07 | Image generation | Background only; products are the 3D model |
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
| 00:16.00 | 960 | Whip whoosh + metallic kit clicks; 4 soft ticks on the checklist | SFX |
| 00:19.00 | 1140 | Warm transition swell, light doorstep ambience (birds, distant street) | SFX |
| 00:22.00 | 1320 | Phone tilt whoosh, 1 tap, message-bubble pop | SFX |
| 00:25.00 | 1500 | Cursor glide, click on « Commander » | SFX |
| 00:27.00 / 27.4 / 27.8 | 1620 / 1644 / 1668 | Three tile pops (Rapide / Fiable / Sécurisé), pitched up | SFX |
| 00:28.70 | 1722 | Riser into end card | SFX |
| 00:29.00 | 1740 | **Sonic logo**: ignition « tick-whoomp » + 3-note kalimba | SFX/Music |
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

## Still open (defaults apply if you just say START)

1. **Delivery uniform (S08)**: do riders really wear a red branded polo? *Default: red polo with the official flame logo, as in the storyboard.*
2. **®** on the end-card logo? *Default: no ®.*
3. **Search sentence**: brief version « Où puis-je trouver… » or storyboard « Où trouver… »? *Default: brief version.*
4. **Remotion company licence key**, if you have one, for `remotion.config.ts`.
