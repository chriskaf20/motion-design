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
| G4 | `generated/G4_delivery_raw.png` → `G4_delivery.png` 2752×1536 | Nano Banana Pro + official refs | Generated polo logo inpainted out; **official** logo-white composited (304×146 @ (442,717)) with fabric shading + grain |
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

## Audio
- Not yet produced (Phase 6, after Gate A). Planned: ElevenLabs music + SFX, generated and licensed under the client's ElevenLabs plan. Cue sheet draft in `00_PRODUCTION_PLAN.md`.

## Generation spend to date
About 3,800 ElevenLabs credits: 7 × Seedream 2K, 1 × Nano Banana Pro 2K and 1 × GPT Image, plus price-check calls.
