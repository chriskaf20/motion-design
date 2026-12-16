# 09 — Voice-over (FR) · v1.1

**Voice:** ElevenLabs library voice *Tony – Punchy Ad & Social Voice* (`fsYODoWLWYJ5ai6CAN3M`): French, light African accent, built for ads. Chosen for a Lubumbashi/Kolwezi audience.
**Model:** `eleven_v4` (audio tags for delivery). No cloned voice was used, so no speaker consent is needed. If the client later supplies a voice to clone, the speaker's written consent is required first.
**Licence:** generated under the client's ElevenLabs plan (commercial use per its terms).

## Script (as heard)
Copy rule: only facts already on screen or on the production site. No prices, no new claims. The search scene (0:06–0:09) is deliberately left without voice, so the typed question speaks for itself.

| In (m:ss.ff @ 60 fps) | Scene | Line | Source take [cut] |
|---|---|---|---|
| 0:00.16 | S01 | Fatigué du charbon ? | `VO_L01_a` [0.20–1.76 s] |
| 0:02.09 | S02 | Marre des plaques électriques ? | `VO_L02_a` [0.22–1.92 s] |
| 0:04.06 | S03 | Plus de gaz… au pire moment ? | `VO_L03_a` [0.14–2.80 s] |
| 0:09.11 | S05 | La solution est là : | `VO_L04_b` [0.06–1.02 s] |
| 0:10.05 | S05 | YetuGaz, la flamme de chez nous ! | `VO_L04_b` [1.30–3.45 s] |
| 0:12.31 | S06 | 6, | `VO_L05_a` [0.12–0.72 s] |
| 0:13.05 | S06 | 12 | `VO_L05_a` [0.72–1.16 s] |
| 0:13.24 | S06 | ou 35 kilos. | `VO_L05_a` [1.16–2.60 s] |
| 0:16.08 | S07 | Des kits de cuisson complets, prêts à brancher. | `VO_L06_a` [0.14–2.72 s] |
| 0:19.07 | S08 | Recharge et livraison express, à domicile. | `VO_L07_b` [0.20–3.04 s] |
| 0:22.11 | S09 | Un message depuis votre téléphone, et c'est commandé. | `VO_L08_a` [0.06–3.04 s] |
| 0:25.02 | S10 | Tout est sur yetugaz.com. | `VO_L09_a` [0.06–2.14 s] |
| 0:27.07 | S11 | Rapide, fiable, sécurisé. | `VO_L10b_a` [0.15–2.20 s] |
| 0:29.02 | S12 | YetuGaz ! | `VO_L11_a` [0.22–1.30 s] |

Sync choices:
- « 6, 12 ou 35 kilos »: each number is cut out and placed 60 ms after its bottle lands, so the impact leads and the word follows.
- « La solution est là : » and « YetuGaz, la flamme de chez nous ! » are cut apart so the line ends before the first bottle lands.
- « Rapide, fiable, sécurisé » was re-recorded faster (take L10b), so « sécurisé » ends on the logo hit and « YetuGaz ! » signs off over the flame.

## Pronunciation
« YetuGaz » is sent to the model as IPA /jetu ɡaz/ (« yé-tou gaz »), so it isn't read with a French "u". **Client check:** please confirm by ear that this matches how the brand is said locally. If it doesn't, give the correct pronunciation and only those three lines need regenerating (about 60 credits).

## Mix
- The music is ducked −9.5 dB and the SFX −6 dB under speech (side-chain from the VO, 60 ms look-ahead, 40 ms attack, 350 ms release).
- The VO sits about 9–12 dB over the bed full-band, and 10–22 dB in the speech band (300 Hz–4 kHz). « 6 » is the tightest at 5.6 dB (speech band), because it shares the moment with the bottle thud.

## Takes generated (2 per line, verbatim prompts)
- `[tired] Fatigué du charbon ?` → L01_a, L01_b
- `[annoyed] Marre des plaques électriques ?` → L02_a, L02_b
- `[disappointed] Plus de gaz… au pire moment ?` → L03_a, L03_b
- `[excited] La solution est là : /jetu ɡaz/, la flamme de chez nous !` → L04_a, L04_b
- `[confident] 6, 12 ou 35 kilos : la bouteille adaptée à vos besoins.` → L05_a, L05_b
- `[confident] Des kits de cuisson complets, prêts à brancher.` → L06_a, L06_b
- `[warmly] Recharge et livraison express, à domicile.` → L07_a, L07_b
- `[warmly] Un message depuis votre téléphone, et c'est commandé.` → L08_a, L08_b
- `[confident] Tout est sur /jetu ɡaz/ point com.` → L09_a, L09_b
- `[confident] Rapide. Fiable. Sécurisé.` → L10_a, L10_b
- `[warmly] /jetu ɡaz/ !` → L11_a, L11_b
- `[confident] [quickly] Rapide, fiable, sécurisé.` → L10b_a, L10b_b

Selected: VO_L01_a, VO_L02_a, VO_L03_a, VO_L04_b, VO_L05_a, VO_L06_a, VO_L07_b, VO_L08_a, VO_L09_a, VO_L10b_a, VO_L11_a. Spend: 574 credits.
