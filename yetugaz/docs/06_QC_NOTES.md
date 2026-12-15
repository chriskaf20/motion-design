# 06 — QC notes (running log; full QC report at Phase 8)

## Gate A — styleframes (v0.4)
Checked at 100 % on every frame:
- [x] 1920×1080, sRGB PNG, no black borders. Edge-luma check on all 12; SF03 right-edge strip fixed in v0.4.
- [x] Fonts loaded (Plus Jakarta Sans / JetBrains Mono), no fallback glyphs, French accents and NNBSP correct.
- [x] No prices on screen (captures re-checked after the mobile re-capture).
- [x] Logo artwork untouched (no recolour, no distortion, aspect locked). No ® on the end card.
- [x] No third-party UI recreated: neutral search bar, neutral message bubble, generic cursor.
- [x] Claims used: express delivery · Lubumbashi & Kolwezi · 15 000+ foyers · paiement à la livraison · 6/12/35 kg · kits. All appear on the production site.
- [x] Title-safe: all type inside 96 px horizontal / 64 px vertical margins.

## Known issues / notes for the client
1. **Live-site bug:** the mobile hero header overlaps the logo and the search icon at 390–430 px width. We avoided that view in the film; we recommend fixing it on the site before the campaign drives traffic there.
2. **G4 cylinder:** the generated cylinder's collar handles differ slightly from the official model. It is barely readable in motion, but a hero close-up would need a re-generation or a 3D replacement.
3. **S06 plinths:** these are CG plinths in a photographic room. Contact shadows are real-time, and the wall/floor perspective is matched by eye. It will be re-checked in motion (dolly).
4. **S09/S10 screens:** screen corners outside the frame or occluded were extrapolated (see `screens.json`). Check in motion for corner drift.
