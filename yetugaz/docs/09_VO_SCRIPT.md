# 09 — Voice-over (FR) · v1.2

**Voice:** ElevenLabs library voice *Tony – Punchy Ad & Social Voice* (`fsYODoWLWYJ5ai6CAN3M`): French, light African accent, built for ads.
**Model:** `eleven_v4` (audio tags `[energetic]`, `[excited]`, `[quickly]`…). No cloned voice was used, so no speaker consent is needed. If the client later supplies a voice to clone, the speaker's written consent is required first.
**Licence:** generated under the client's ElevenLabs plan (commercial use per its terms).

## What changed in v1.2 (client notes)
1. **Pronunciation « ye-tou gaz ».** v1.1 sent the brand as IPA /jetu ɡaz/, which the voice read as « jé-tu ». v1.2 spells it in French, **« Yétou Gaz »**, in every prompt. Spectral check on the selected takes (N05_a, N10_a, N12_b): the start of « Yé » has no sustained fricative noise (3–9 kHz share of energy mostly 0.02–0.10 per 20 ms window, against 0.84–0.95 through the « ch » of « charbon »). That is consistent with a glide /j/, not /ʒ/. **Client: please confirm by ear.**
2. **More drive and speed.** Every line is delivered `[energetic]`/`[excited]` + `[quickly]`. Playback is then **1.10× faster**, with pitch and formants preserved (Rubber Band, `rubberband=tempo=1.1:pitchq=quality:formant=preserved`). Pauses inside lines were tightened at word gaps. The music ducks less under speech (−8 dB instead of −9.5 dB), so the bed keeps driving.
3. **More context.** The voice now carries the full story, including the search scene (0:06–0:09), which was silent in v1.1: the problem (smoke, power cuts, running out mid-cooking), the need (gas delivered home), the brand, the range (6/12/35 kg for home and pro), the kit contents, refill + express delivery in Lubumbashi and Kolwezi, ordering by one message with payment on delivery, the URL, and the proof trio.

Copy rule (unchanged): only facts that are on screen or on the production site. No prices, no new claims. « payez à la livraison », « Lubumbashi · Kolwezi », « Format Pro 35 kg », « livraison express à domicile » and the kit parts all come from the site's claims table (`00_PRODUCTION_PLAN.md` §0.5). The order message is not named as WhatsApp; the bubble stays neutral.

## Script (as heard)
Times are in the film, at 60 fps. The source cut is in the take's original seconds, before the 1.10× stretch.

| In → out | Scene | Line | Source take [cut] |
|---|---|---|---|
| 0:00.14 → 0:01.39 | S01 | Fatigué de la fumée du charbon ? | `VO_N01_a` [0.06–1.62 s] |
| 0:02.03 → 0:04.11 | S02 | Les plaques électriques… et les coupures de courant ? | `VO_N02_a` [0.06–2.42 s] |
| 0:04.27 → 0:05.48 | S03 | Et plus de gaz en pleine cuisson ? | `VO_N03_b` [0.13–1.62 s] |
| 0:06.05 → 0:08.10 | S04 | Vous cherchez du gaz, livré directement chez vous ? | `VO_N04_b` [0.13–2.42 s] |
| 0:09.06 → 0:12.08 | S05 | La solution, c'est Yétou Gaz ! La flamme de chez nous. | `VO_N05_a` [0.06–3.40 s] |
| 0:12.33 → 0:13.00 | S06 | 6, | `VO_N06_b` [0.14–0.64 s] |
| 0:13.09 → 0:13.31 | S06 | 12, | `VO_N06_b` [0.70–1.12 s] |
| 0:13.45 → 0:14.40 | S06 | 35 kilos : | `VO_N06_b` [1.38–2.40 s] |
| 0:14.43 → 0:16.18 | S06 | pour la maison comme pour les pros. | `VO_N06_b` [2.67–4.42 s] |
| 0:16.23 → 0:17.07 | S07 | Des kits complets : | `VO_N07_b` [0.06–0.86 s] |
| 0:17.13 → 0:19.32 | S07 | réchaud, tuyau, détendeur… prêts à brancher ! | `VO_N07_b` [1.16–3.72 s] |
| 0:19.35 → 0:21.10 | S08 | Votre recharge, livrée en express, | `VO_N08_b` [0.24–1.98 s] |
| 0:21.17 → 0:22.34 | S08 | à Lubumbashi et Kolwezi ! | `VO_N08_b` [2.70–4.12 s] |
| 0:22.53 → 0:25.23 | S09 | Commandez en un seul message, et payez à la livraison. | `VO_N09_a` [0.06–2.82 s] |
| 0:25.29 → 0:26.52 | S10 | Tout est sur Yétou Gaz point com ! | `VO_N10_a` [0.05–1.58 s] |
| 0:27.05 → 0:28.52 | S11 | Rapide, fiable, sécurisé. | `VO_N11_b` [0.13–2.10 s] |
| 0:29.00 → 0:30.01 | S12 | Yétou Gaz ! | `VO_N12_b` [0.19–1.30 s] |

Sync choices:
- « courant » lands on the power-off (3.73 s). « gaz » lands as the flame dies (4.80 s).
- « Vous cherchez du gaz, livré directement chez vous ? » runs over the typing and ends 0.5 s before Enter.
- « 6, 12, 35 kilos » are cut apart and placed 60 ms after each bottle lands. « pour la maison comme pour les pros » follows on the third bottle.
- « message » lands 0.1 s after the order bubble appears (23.6 s).
- « Rapide » starts on the first value tile. « Yétou Gaz ! » starts on the logo ignition (29.0 s). The word « Gaz » ends at 29.89 s, and the cut of the take's tail falls inside the film's 0.08 s VO fade-out.
- Three lines run on a little past the cut: the S06 line 0.30 s into S07, the S07 line 0.54 s into S08, and the S08 line 0.57 s into S09. This is a deliberate overlap, as in fast-paced ad reads.

## Mix
- VO bus +4.5 dB. Side-chain ducking from the VO: music −8 dB (v1.1: −9.5), SFX −6 dB; 60 ms look-ahead, 40 ms attack, 350 ms release.
- VO over the bed, speech band (300 Hz–4 kHz): 11–27 dB on most lines. The tightest are « 6 » at 6.6 dB (it shares the moment with the bottle thud, as in v1.1) and « Yétou Gaz ! » at 11 dB over the final hit.

## Takes generated (2 per line, verbatim prompts)
- `[energetic] [quickly] Fatigué de la fumée du charbon ?` → N01_a, N01_b
- `[energetic] [quickly] Les plaques électriques… et les coupures de courant ?` → N02_a, N02_b
- `[energetic] [quickly] Et plus de gaz en pleine cuisson ?` → N03_a, N03_b
- `[curious] [quickly] Vous cherchez du gaz, livré directement chez vous ?` → N04_a, N04_b
- `[excited] [quickly] La solution, c'est Yétou Gaz ! La flamme de chez nous.` → N05_a, N05_b
- `[confident] [quickly] 6, 12, et 35 kilos : pour la maison comme pour les pros.` → N06_a, N06_b
- `[energetic] [quickly] Des kits complets : réchaud, tuyau, détendeur… prêts à brancher !` → N07_a, N07_b
- `[energetic] [quickly] Votre recharge, livrée en express à domicile, à Lubumbashi et Kolwezi !` → N08_a, N08_b
- `[warmly] [quickly] Commandez en un seul message, et payez à la livraison.` → N09_a, N09_b
- `[excited] [quickly] Tout est sur Yétou Gaz point com !` → N10_a, N10_b
- `[confident] [quickly] Rapide, fiable, sécurisé.` → N11_a, N11_b
- `[excited] Yétou Gaz !` → N12_a, N12_b

Selected: N01_a, N02_a, N03_b, N04_b, N05_a, N06_b, N07_b, N08_b, N09_a, N10_a, N11_b, N12_b. The v1.1 takes are kept in `audio/source/vo/v1_1/`.
