# 03 — Asset inventory

Status key: **OFFICIAL** = brand-owned, used unaltered. **CAPTURE** = screenshot of the live production site. **GEN** = AI-generated plate (prompts in `05_PROMPTS.md`). **CODE** = drawn in code for this film.

## Brand & product (OFFICIAL — from yetugaz-eight.vercel.app)
| File | Size | Use | Notes |
|---|---|---|---|
| `public/assets/brand/logo-red-slogan.png` | 2560×1268 RGBA | S05 reveal | « yetu Gaz » + flame + « LA FLAMME DE CHEZ NOUS » |
| `public/assets/brand/logo-red.png` | 2560×1268 RGBA | S12 end card | No ®, per client default |
| `public/assets/brand/logo-white.png` | 2560×1268 LA | 3D cylinder decal, G4 polo | |
| `public/assets/brand/logo-white-slogan.png` | 2560×1268 | spare | |
| `public/assets/brand/favicon-flame.png` | 512² | spare (flame mark) | |
| `public/assets/products/bonbonnes-yetugaz.glb` | ~18k verts | S06 | Groups BOTTLE_small/medium/large; site material spec replicated in `src/components/Cylinders.tsx` |
| `public/assets/kits/pack-12kg-3plaques.jpg` | 1200×896 | S07 | Site product photo, unaltered (masked edges only) |
| `public/assets/kits/kit-6kg.jpg`, `pack-12kg-2plaques.jpg`, `pack-35kg-pro.jpg` | 1200×896 | spare / cut-downs | |

## Website captures (CAPTURE — Playwright, prices hidden at DOM level)
| File | Viewport | Use |
|---|---|---|
| `public/assets/web/desktop_hero.png` | 1440×900 @2x | S10 laptop |
| `public/assets/web/desktop_kits.png` | 1440×900 @2x | spare |
| `public/assets/web/mobile_kits.png` | 430×932 @3x | S09 phone, S10 phone (re-captured v0.4: title clear of sticky header) |
| `public/assets/web/mobile_hero.png` | 430×932 @3x | **not used**: shows the live site's header collision bug (see QC notes) |

Price hiding: leaf text nodes matching price patterns ($NN, USD/TTC, RECHARGE $NN) are set `visibility:hidden` before capture. The layout is untouched, and no text is invented.

## Generated plates (GEN — ElevenLabs connector, 2K)
| ID | File | Model | Post-processing |
|---|---|---|---|
| G1 | `generated/G1_charcoal.png` 2048×1152 | Seedream 5 Pro | none |
| G2 | `generated/G2_hotplate.png` 2048×1152 | Seedream 5 Pro | none (unbranded appliance) |
| G3 | `generated/G3_gasflame.png` 2048×1152 | Seedream 5 Pro | removed a stray circular artefact at ~(172,545) with a feathered patch |
| G4 (v1.2) | `generated/G4_delivery_raw.png` → `G4_delivery.png` 2752×1536 | Nano Banana Pro image edit of the v1.1 plate + official 12 kg ref | Pose corrected: the cylinder is set down by the collar, arm straight, body leaning, so it reads as heavy. Generated polo print replaced by the **official** logo-white with `tools/polo_logo.py` (215×103, angle 6°, cloth shading + grain). v1.1 files kept as `G4_delivery_v1.png` / `G4_delivery_raw_v1.png` |
| G5a | `generated/G5a_phone_green.png` → `_plate.png` + `_mask1.png` | Seedream 5 Pro | Green screen keyed (`tools/screen_key.py`), despilled, screen filled near-black; quad in `screens.json` |
| G5b | `generated/G5b_laptop_green.png` → `_plate.png` + `_mask1/2.png` | Seedream 5 Pro | As G5a; laptop + phone mattes separated (MORPH_OPEN) |
| G6 | `generated/G6_stage.png` 2048×1152 | Seedream 5 Pro | none |
| G7 | `generated/G7_ribbon.png` 1280×720 RGBA | GPT Image (transparent) | none |

The generated people (G4) are synthetic: no real person is depicted. The cylinder in G4 is a generated likeness guided by the official product photo. Known deviation: its collar handles differ slightly from the real collar posts (QC note).

## Code-drawn (CODE)
- Line-icon set (`src/components/Icons.tsx`): search, send, pin, truck, tag, refill, flame, burner, chat, check, bolt, shield-check, lock, clock, crossed-flame, cursor. 24-unit grid, 1.75 stroke, stroke-on ready.
- Highlight bar, brush underline, frosted-glass cards, paper stage, grain (SVG turbulence), vignette.

## Fonts (OFL)
- Plus Jakarta Sans 500/700/800 normal + italic. JetBrains Mono 500/600. Self-hosted woff2 in `public/fonts/` (from @fontsource).

## Motion plates (GEN — Veo 3.1 Fast, image-to-video from the approved stills, 1080p, 4 s, 24 fps, no audio)
| ID | File | Source still | Use / edit |
|---|---|---|---|
| V1 | `public/assets/video/V1_charcoal.mp4` | G1 | S01, full clip, slow code push 1.04→1.09 |
| V2 | — (rejected, not in project) | G2 | Veo added real flames to an electric coil (factually wrong). S02 uses the G2 still plus a code-driven coil glow and heat shimmer instead |
| V3 | `public/assets/video/V3_gasflame.mp4` | G3 (cleaned) | S03, edited as 0–0.4 s + 2.3–4.0 s to drop frames ~12–50, where a utensil intrudes |

## Logo layers (derived, lossless)
`public/assets/brand/logo-red{,-slogan}-{flame,word}.png`: the official lockups split by connected components into flame and wordmark on the original 2560×1268 canvas. Recombination is pixel-identical to the source (max diff 0). Used only to animate the ignition (S05, S12). No pixel is redrawn.

## Audio (GEN — ElevenLabs Music v2.5 + Text-to-Sound v3, made for this film)
Sources used are in `audio/source/` (21 files, MP3 as delivered by the generator). Takes not chosen stay in the generator's history. Prompts: `05_PROMPTS.md`. Placement: `07_AUDIO_CUE_SHEET.md`. Mix: `tools/mix_audio.py`.
| Role | Files |
|---|---|
| Music | `M_intro_a` (0–4 s tension, built-in cut on S03), `M_main_b` (120 BPM Afro-house, 9–30 s) |
| SFX | charcoal_b, hotplate_off_a, gas_out_a, typing_a+b (cut into single-key grains), pop_a/b, ping_a, riser_a/b, ignition_a/b, land_b, whoosh_a/b, clicks_b, ambience_b, mouse_a, kalimba_a |
| Outputs | `public/audio/mix.wav` (with VO), `mix_noVO.wav`, `music_only.wav`, `sfx_only.wav`, `vo_only.wav` (48 kHz / 24-bit) + `mix_report.json` |

Licence: generated under the client's ElevenLabs plan (commercial use per its terms). No library or third-party music.

### Voice-over (v1.2)
`audio/source/vo/VO_N*.mp3`: 12 selected takes, ElevenLabs `eleven_v4`, library voice « Tony – Punchy Ad & Social Voice » (`fsYODoWLWYJ5ai6CAN3M`). The brand is spelled « Yétou Gaz » so it is said ye-tou gaz. Takes play at 1.10× with pitch preserved (Rubber Band in `tools/mix_audio.py`). `_takes_meta.json` holds the prompts, durations and word timings of all 24 takes. Script, cuts and sync are in `09_VO_SCRIPT.md`. The v1.1 takes are archived in `audio/source/vo/v1_1/`. No cloned voice was used.

## Unused captures
`mobile_hero.png` stays unused in the film (live-site header bug, see QC notes). S09 uses `mobile_kits.png` only.

## Generation spend
- Gate A (stills): about 3,800 credits.
- Production (3 Veo clips, 4 music takes, 28 SFX takes): 4,202 credits.
- Voice-over (v1.1, 24 TTS takes): 574 credits.
- Account after v1.1: 20,967 / 30,099 used, 9,132 remaining.
- v1.2 (G4 pose edit: 4 × Nano Banana Pro 2K edits; new VO: 24 TTS takes): 6,169 credits. The image edit was most of it.
- Account after v1.2: 27,136 / 30,099 used, **2,963 remaining** until the monthly reset.
