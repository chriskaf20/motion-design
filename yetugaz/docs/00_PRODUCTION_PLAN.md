# YetuGaz — 30 s Commercial · Production Plan (v0.1, awaiting START)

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
| yetugaz.com | **Allowed during this audit** (environment updated). Site is a single WordPress page; its firewall resets rapid requests |
| Behance, Pinterest, Vimeo, Dribbble, Motionographer, Freesound | **Blocked** by the environment's network policy. Research is limited to web search results unless you allow these hosts |
| ElevenLabs (full connector) | **Available**, Starter plan, about **17 600 credits left** this cycle. It offers image generation (Nano Banana Pro, GPT Image, Seedream, FLUX), video generation (Veo 3.1, Kling, Seedance), SFX v3 and Music v2.5. Every generation spends your credits |
| Higgsfield | Connected, but **0.41 credits**: effectively no generation. Its Epidemic Sound SFX catalogue search works (charcoal crackle results found). Download and licence terms are unverified |
| Gemini API key (from the earlier voice-over work) | The key refuses model listing (`API_KEY_SERVICE_BLOCKED`). Not counted on for images |
| HyperFrames, Canva, FLORA | Connected, not needed for this pipeline |

### 0.4 Asset inventory: verified official assets (downloaded from yetugaz.com)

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

### 0.5 Verified facts vs. brief (product accuracy, Phase 5 rule "do not invent claims")

| Brief element | Website evidence | Status |
|---|---|---|
| Slogan « La flamme de chez nous » | Yes (logo and hero) | ✅ Verified |
| Lubumbashi & Kolwezi | Yes | ✅ Verified |
| 6 kg cylinder | Yes (kit $46: burner and pot stand included) | ✅ Verified |
| 12 kg cylinder | Yes (kits $90 / $110 / $115) | ✅ Verified |
| **35 kg cylinder** | Large cylinder appears in the group photo, but **no "35 kg" text anywhere** | ⚠️ **Needs client confirmation** |
| Kits and accessories (régulateur, collier, tuyau, réchaud 2/3 plaques, brûleur, support marmite) | Yes | ✅ Verified |
| Refill (« recharge ») | Only in testimonials and « points de ravitaillement »; no refill offer described | ⚠️ Needs wording confirmation |
| **Home delivery (« livré à domicile »)** | **Not mentioned anywhere.** The site promotes points of sale and a distributor network | ❌ **Must be confirmed before it can appear.** The search query and scene 20–24 depend on it |
| Ordering process | « Commandez » buttons open **WhatsApp** (+243 963 274 444). No online shop (store API returns no products) | ✅ Verified. Ordering = website → WhatsApp |
| Phones | +243 963 274 444 · +243 848 011 116 | ✅ Verified |

Website quality issues to report to the client (they affect the "verified website" scene): leftover theme footer links (« About Sprintly », « Our Trainers », « Club Rules »…), typo « Devenir Founiseur », impact counters rendered as « 0 », and the second phone's `tel:` link is missing a digit (+24384801116). I will show only the hero and kit sections in the ad, never the broken footer.

### 0.6 Missing inputs (blocking)

1. **Approved YetuGaz V12 storyboard.** It was not found anywhere on the machine. Styleframes must match it, so I need it before styleframes.
2. **Reference videos.** None present. Frame extraction and timing analysis cannot run until they are uploaded.
3. **High-resolution product photography**: each cylinder (6, 12, 35 kg) isolated, ≥ 3000 px tall, front and three-quarter views. Also each kit component isolated, uncomposited. Without these, product scenes are capped at small on-screen sizes.
4. **Vector logo** (SVG/AI/PDF), plus the cylinder lockup (white "yetu" with flame-y) and brand guidelines if they exist.
5. **Claim confirmation**: 35 kg availability, home delivery (zone, how ordered, any fee or delay wording), refill service wording, whether to show prices.
6. **Delivery imagery**: any real photo of YetuGaz delivery (rider, vehicle, uniform). I will not invent a branded delivery vehicle or uniform.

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

Act I (0–9 s) is cold, smoky and desaturated: everyday cooking pain. Act II (9–30 s) is the warm YetuGaz world: deep near-black stage, glossy red cylinders, the flame mark as the recurring transition device. **The flame is the through-line**: the dying blue gas flame at 5 s is reborn as the YetuGaz flame mark at 9 s (match cut).

### Colour system

| Token | Hex | Use |
|---|---|---|
| `brand.red` | #B5191C | Logo, key type, wipes |
| `brand.redHot` | #D3141B | Product highlights, CTA |
| `ink` | #140609 | Stage background (from site) |
| `ink.2` | #290F12 | Gradients, depth |
| `blush` | #FFEDE6 | Light panels, website frame |
| `white` | #FFFFFF | Type on red and dark |
| `flame.blue` | #3D7BFF → #9BC4FF | Real LPG flame (Act I and the match cut) |
| `ember` | #FF7A1A → #FFC247 | Charcoal glow, warm accents (sparingly) |
| Act I grade | desaturated −40 %, cool shadows, lifted blacks | Problem scenes |

### Typography

- Display: **Plus Jakarta Sans ExtraBold/Bold** (already on the YetuGaz site, OFL, closest family to the logo's heavy geometric letterforms).
- Text/UI: **Inter** 400/600 (site font, used for the search UI and website scene).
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
| S6 | 12–16 s | 720–959 | Official cylinders 6 / 12 / 35 kg land one by one on a dark stage, rim light | « 6 kg » « 12 kg » « 35 kg » (⚠ 35 kg pending) + « Pour chaque foyer. » | 2.5D dolly, overshoot landings, DOF rack | Camera slides right into kit |
| S7 | 16–20 s | 960–1199 | Kit "unpacks": régulateur, collier, tuyau, réchaud 2/3 plaques, brûleur, support marmite | « Des kits pour chaque besoin. » | Exploded-view parallax, components fan out | Components collapse into a location pin |
| S8 | 20–24 s | 1200–1439 | Refill and distribution: map of Lubumbashi and Kolwezi with points of sale; delivery shot (⚠ only if confirmed, with a real client photo) | « Recharge » « Points de vente » « Livraison à domicile »(⚠) · « Lubumbashi · Kolwezi » | Pins drop with stagger, map parallax | Pin zooms into browser |
| S9 | 24–27 s | 1440–1619 | Real yetugaz.com hero and kits section (captured at 1920 px from the live site), cursor taps « Commandez » → WhatsApp hand-off | « Commandez en un clic. » + yetugaz.com | Device-free floating browser, scroll, click ripple | Browser collapses into logo |
| S10 | 27–30 s | 1620–1799 | End card: official logo, slogan, CTA, phone | « Commandez sur yetugaz.com » · « +243 963 274 444 » | Logo settles, flame flicker loop, sonic logo | Hold to black at 29.9 s |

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

Before generating, I'll give you an estimate of how many ElevenLabs credits it will use and wait for your OK.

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
2. Confirm **35 kg**, **home delivery** and **refill** wording, and whether **prices** appear (recommended: no prices).
3. Provide **high-res product photos** and a **vector logo**, or approve the plan to proceed with the web-resolution assets at reduced on-screen sizes.
4. Approve spending **ElevenLabs credits** on G1–G3 and on music/SFX, or supply licensed music.
5. Confirm the S9 hand-off shows WhatsApp as the ordering channel (as the site does), using a neutral chat bubble rather than a recreated WhatsApp interface.
6. Confirm the Remotion licence situation for Atlas Africa Group.
