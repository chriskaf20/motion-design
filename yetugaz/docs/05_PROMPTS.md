# 05 — Generation prompts log
Every AI-generated image used (or attempted) for the YetuGaz film, verbatim, in generation order. Generated through the ElevenLabs creative connector. Models: Seedream 5 Pro (ByteDance), Nano Banana Pro (Google Gemini 3 Pro Image), GPT Image (OpenAI).
Post-processing applied after generation is listed per asset in `03_ASSET_INVENTORY.md`. Official brand artwork (logo, products, website) is never generated: it comes from the production site.
Cost-check calls with the placeholder prompt `test` (used to read prices before spending) are omitted.

## G1 · Charbon (S01)

- Model: `bytedance-seedream-5-pro`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`

```text
A cinematic photorealistic close-up of a traditional round charcoal cooking brazier in a Central African home at night. The worn, soot-blackened clay-and-metal bowl sits in the lower left third of the frame, seen from a slightly low three-quarter angle. It is filled with lumps of wood charcoal, their cracks glowing deep orange and red, tiny sparks and ash flecks floating. Thick grey-white smoke curls upward from the embers and drifts across the upper half of the frame, lit from below by the ember glow. Background: near-black, out of focus, with a faint warm bokeh. Composition: generous dark negative space in the upper right two thirds for a headline. Lighting: the embers are the only key light, warm orange underlighting on the smoke, cool blue ambient fill in the shadows. Captured on a cinema camera with a 50mm lens at f/2, shallow depth of field, fine film grain, high-end commercial look. No people, no text, no logos.
```

## G2 · Plaque électrique (S02)

- Model: `bytedance-seedream-5-pro`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`

```text
A cinematic photorealistic product shot of a single unbranded electric hot plate on a dark kitchen counter at night. The black enamel and brushed steel hot plate sits in the lower centre-right of the frame, seen from a high three-quarter angle. Its spiral heating coil glows intense red-orange, with a soft heat shimmer above it and a red glow reflecting on the steel rim. The kitchen around it is dark and moody, a dim tiled wall far behind, out of focus. Composition: dark negative space across the upper half for a headline. Lighting: the glowing coil is the main light source, a faint cool blue rim light from the back right edge. Shot with a 35mm lens at f/2.8, shallow depth of field, fine film grain, premium commercial grade. No people, no text, no logos, no brand markings on the appliance.
```

## G3 · Brûleur gaz (S03)

- Model: `bytedance-seedream-5-pro`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`

```text
A cinematic photorealistic macro shot of a single gas burner on an unbranded stainless-steel table stove in a dark kitchen at night. The round burner head sits in the lower right third of the frame, seen from a low three-quarter angle level with the pan support grate. A small, weak ring of blue gas flame flickers unevenly around the burner, some flame tips already gone out as if the gas is running out, a thin wisp of smoke rising. The steel catches cool blue reflections from the flame. Background: near-black kitchen, softly out of focus, a hint of warm light far behind. Composition: dark negative space in the upper left two thirds for a headline and an icon. Lighting: the blue flame is the key light, very low ambient. Shot with a 100mm macro lens at f/2.8, shallow depth of field, fine film grain, premium commercial look. No people, no text, no logos.
```

## G4 · Livraison à domicile (S08) — with official references

- Model: `gemini-3-pro-image`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "connect_from": ["OIcaOGBGjAnN949ZGaxg", "MRfMFMe5FDqtMGL3wMTl"], "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`

```text
Using the attached references:
- Reference 1 provides the exact shape, red paint, brass valve, handles and white "yetu Gaz" flame logo of the 12 kg gas cylinder.
- Reference 2 provides the official Yetu Gaz logo (flame above the "yetu Gaz" wordmark).

Generate a warm, photorealistic lifestyle photograph for a premium TV commercial, set in Lubumbashi, DR Congo. On the left, a young Congolese delivery man is seen from behind at three-quarter angle, wearing a red polo shirt with the Yetu Gaz logo from Reference 2 printed in white across the upper back, and a red cap. He carries the 12 kg red Yetu Gaz cylinder from Reference 1 against his hip, its white logo visible, preserving its shape exactly. On the right of the centre, a smiling Congolese woman in her thirties stands in the open doorway of her well-kept home, wearing a colourful African wax-print dress, greeting him warmly. Setting: the front porch of a cream-coloured house with a wooden door, potted green plants and a wall lantern. Lighting: golden late-afternoon sun from the right, soft warm bounce, gentle shadows. Composition: the two people occupy the left and centre; the right third is a softer, slightly out-of-focus area of the porch wall for a headline. Shot on an 85mm lens at f/2, shallow depth of field, natural skin tones, crisp commercial finish. No other text.
```

### G4 v1.2 · cylinder hold corrected (client note: « trop légère »)
v1.1 showed the delivery man holding the cylinder horizontally under one arm, like a light object. v1.2 edits that plate and changes only the pose.
- Tool: image edit · Model: `gemini-3-pro-image` · 4 variations (1,218 credits each)
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "connect_from": ["dVdkZaRUcByYMCtVlsf1" (v1.1 G4 plate), "OIcaOGBGjAnN949ZGaxg" (official 12 kg photo)], "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`
- Selected: variation 2 (`yUBlCGiuh0UmQrRBAelq`). He leans forward and sets the full cylinder down by the top collar, arm straight, knees bent, eyes on the bottle. It reads as heavy. Variations 1 and 3 (arm straight, shoulder dipped) were runners-up. Variation 4 was rejected: its bent elbow still reads as light.
- Post: `tools/polo_logo.py` (generated polo print detected inside the shirt silhouette → inpainted → **official** `logo-white.png` fitted to the print's oriented box at 0.88× scale, +12 px, shaded with the cloth luminance, plus blur and grain).

```text
Edit the first image (the doorstep delivery photograph). Keep everything identical: same camera, framing, porch, door, plants, lantern, golden late-afternoon light, the smiling woman in the wax-print dress, the delivery man's red cap, red polo with the white logo on his back, dark trousers, his position on the left of the frame.

Change ONLY how the delivery man holds the gas cylinder, so it clearly reads as a full, heavy 12 kg steel cylinder. Right now he holds it horizontally under his arm like a light object — remove that.

New pose: the cylinder stands upright (vertical, valve on top). He carries it with his right hand gripping the top protective collar ring above the valve, right arm fully extended straight down and tense, the cylinder hanging vertically beside his right leg with its base a few centimetres above the porch floor. Because of the weight his right shoulder is visibly lowered, his torso leans slightly to his left to counterbalance, his knees slightly bent, his left arm held a little away from his body for balance. Visible tension in his right forearm and hand. Realistic weight and physics.

The cylinder must match the second image exactly: same red paint, same shape, collar and base ring, brass valve, and the white flame logo with the "yetu Gaz" wordmark, facing the camera, not distorted. Photorealistic, natural contact shadows, crisp commercial finish. No extra text, no other changes.
```

## G5a · Smartphone plate (S09)

- Model: `bytedance-seedream-5-pro`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`

```text
A photorealistic close-up product photograph of a modern, unbranded black smartphone floating at a dynamic tilted angle, rotated about 15 degrees, seen from slightly below, occupying the left half of the frame and partially cropped by the bottom-left edge. The entire screen is a flat, uniform, pure chroma-key green (#00FF00) with no interface, no reflections, no notch content, edge to edge inside a thin black bezel. Background: warm light grey studio with soft bokeh and a gentle warm red glow from the lower right. Lighting: soft studio key from the top left, crisp specular highlight along the phone's metal frame. Shot with a 90mm lens at f/4, sharp phone, softly blurred background, high-end tech advertising look. No logos, no text, no hands.
```

## G5b · Laptop + phone plate (S10)

- Model: `bytedance-seedream-5-pro`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`

```text
A photorealistic premium product photograph of an open, unbranded silver laptop and an unbranded black smartphone standing upright on a stand just in front of its right corner, on a light warm-grey desk. The laptop is seen from a three-quarter angle, its screen facing slightly to the left, placed in the right half of the frame. Both screens are flat, uniform, pure chroma-key green (#00FF00), edge to edge inside their bezels, with no interface and no reflections. Background: softly blurred warm light-grey office wall with a gentle red-tinted glow from the right. The left half of the frame is calm, softly lit negative space for a headline. Lighting: soft daylight from the left, subtle rim highlights on aluminium edges, soft contact shadows on the desk. Shot with a 50mm lens at f/4, crisp devices, soft background, high-end tech advertising look. No logos, no text, no people.
```

## G6 · Studio stage — first attempt (server 500, no output, not used)

- Model: `bytedance-seedream-5-pro`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`

```text
A photorealistic, empty, warm interior studio set for a premium product commercial, with nothing on the floor: a smooth warm off-white plaster wall (colour close to #F4F1EC) curving softly into a matching seamless floor. Soft natural daylight streams in from a tall window out of frame on the right, casting a gentle diagonal light pattern and leaf shadows across the wall. On the far left edge, a lush green potted plant (monstera and fiddle-leaf fig) in a ceramic pot, partially cropped and softly out of focus. The centre and right of the frame are clean, open and evenly lit, ready for products to be placed later. Camera at waist height, eye-level, straight-on, 50mm lens at f/4, the wall softly out of focus. Calm, warm, upscale commercial look. No objects in the centre, no products, no text, no people.
```

## G7 · Red satin ribbon (brand-world element)

- Model: `gpt-image-2.5-sunburst`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "model_parameters": {"aspect_ratio": "16:9", "background": "transparent", "quality": "high"}}`

```text
A single long ribbon of glossy deep-red satin silk (colour #C8181A), flowing in one elegant S-shaped sweep from the bottom left to the top right, twisting once so both its glossy front and darker reverse side are visible. Soft studio lighting with crisp white specular highlights along the folds and deep crimson shadows. Photorealistic, high-end advertising element. Isolated on a fully transparent background, no shadow, no other objects, no text.
```

## G6 · Studio stage — final (S06)

- Model: `bytedance-seedream-5-pro`
- Parameters: `{"flow_id": "FUUFnultnrzEPIMW80aa", "generations_count": 1, "model_parameters": {"aspect_ratio": "16:9", "resolution": "2K"}}`

```text
A photorealistic, empty, warm interior studio set for a premium product commercial: a smooth warm off-white plaster wall curving softly into a matching seamless off-white floor. Soft natural daylight streams in from a tall window out of frame on the right, casting a gentle diagonal light pattern and soft leaf shadows across the wall. On the far left edge, a lush green potted plant in a pale ceramic pot, partially cropped and softly out of focus. The centre and right of the frame are clean, open and evenly lit, an empty floor area ready for products to be placed later. Camera at waist height, straight-on, 50mm lens at f/4, the wall slightly out of focus. Calm, warm, upscale commercial look. The centre of the frame is empty: no objects, no products, no furniture, no text, no people.
```

## Phase 6/7 — motion plates, music and SFX (production, v1.0)

Every prompt below is verbatim. Two takes per audio prompt (`generations_count` 2, suffix _a/_b); the take used is listed in `07_AUDIO_CUE_SHEET.md`.

### V1_charcoal

- Model: `veo-3.1-fast-generate-001`
- Parameters: `{"duration_secs": 4, "resolution": "1080p", "aspect_ratio": "16:9", "generate_audio": false}` · image-to-video from flow node `AW4DwtelB6fPZJWQJvbC`

```text
Animate the provided still image as the start frame. Cinematic photorealistic night shot of a traditional charcoal brazier full of glowing coals. Camera: tripod-locked, with a very slow, smooth push-in of only a few percent over the whole clip; no pans, no cuts. Action: thick grey-white smoke rises continuously from the coals and curls slowly upward and to the left, drifting through the beam of warm light; the embers breathe and pulse between deep red and orange; a few tiny sparks float up and fade. Keep the brazier, the coals, the framing, the dark background and the warm low-key lighting exactly as in the image. The scene stays empty of people, hands, text and logos. Mood: heavy, tired, smoky late evening. Shot on 35mm, shallow depth of field, natural motion, real-time speed.
```

### V2_hotplate (REJECTED)

- Model: `veo-3.1-fast-generate-001`
- Parameters: `{"duration_secs": 4, "resolution": "1080p", "aspect_ratio": "16:9", "generate_audio": false}` · image-to-video from flow node `i9LnBTONbFKHvGUUL7sY`

```text
Animate the provided still image as the start frame. Cinematic photorealistic product shot of an unbranded electric hot plate on a dark kitchen counter at night. Camera: tripod-locked with a very slow, smooth dolly-in of a few percent over the whole clip; no pans, no cuts. Action: the spiral heating coil glows and slowly intensifies from deep red to bright red-orange, pulsing gently; a faint heat shimmer rises above the coil, softly distorting the darkness behind it; the red glow spills a little more onto the brushed steel rim. Keep the hot plate design, its position, the framing and the dark blue-black surroundings exactly as in the image. The scene stays empty of people, hands, pots, text and logos. Mood: tense, slow, uncomfortable heat. Shot on 35mm, shallow depth of field, real-time speed.
```

### V3_gasflame

- Model: `veo-3.1-fast-generate-001`
- Parameters: `{"duration_secs": 4, "resolution": "1080p", "aspect_ratio": "16:9", "generate_audio": false}` · image-to-video from flow node `EdSpJl94acBz8pVrOu76`

```text
Animate the provided still image as the start frame. Cinematic photorealistic close shot of a single gas burner on an unbranded stainless-steel stove in a dark kitchen at night. Camera: tripod-locked with a very slow, smooth push-in of a few percent; no pans, no cuts. Action: [00:00-00:01.5] the small blue flame ring flickers weakly and unevenly. [00:01.5-00:03] the flames sputter, shrink and break into a few separate tongues, the blue light on the steel fading. [00:03-00:04] the last flame goes out completely, leaving the burner dark with a thin wisp of smoke rising and the kitchen almost black. Keep the stove, pan supports, framing and cold blue-black lighting exactly as in the image. The scene stays empty of people, hands, text and logos. Mood: disappointment, the gas has run out. Shot on 35mm, shallow depth of field, real-time speed.
```

### M_main (a/b)

- Model: `eleven_music_v2_5`
- Parameters: `{"duration_seconds": 22, "instrumental": true, "lyrics_type": "instrumental"}`

```text
Modern premium Afro-house instrumental at 120 BPM, confident and joyful, starting instantly on the downbeat at full energy with a punchy kick, warm deep sub bass, crisp shakers, claps and congas, and bright clean Congolese-rumba-style electric guitar riffs in sweet interlocking patterns, with soft warm synth pads underneath. Crisp, polished, wide modern commercial production that leaves space in the midrange for a future voice-over. The energy stays high and steady throughout, then ends with a clean, punchy final button hit on the last downbeat at 21 seconds, followed by a short natural tail.
```

### M_intro (a/b)

- Model: `eleven_music_v2_5`
- Parameters: `{"duration_seconds": 10, "instrumental": true, "lyrics_type": "instrumental"}`

```text
Dark, minimal cinematic tension intro at 120 BPM: a low filtered sub drone, a muted heartbeat-like kick on every beat, sparse dry filtered percussion ticks and a faint airy pad, sounding tired and restless. Energy builds very slowly and steadily, with a rising filtered noise sweep and rising pitch tension in the final three seconds, ending on a sharp cut to silence exactly at the end.
```

### charcoal

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 3, "prompt_influence": 0.5}`

```text
Close-up charcoal brazier at night: glowing coals crackling and popping softly, small ember snaps, a low airy whoosh of rising smoke, intimate and dry, no music
```

### hotplate_off

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 2.5, "prompt_influence": 0.5}`

```text
Electric hot plate buzzing with a steady mains electrical hum, then an abrupt power cut: a heavy relay thunk and a descending electrical whine dying into silence
```

### gas_out

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 2.5, "prompt_influence": 0.5}`

```text
Gas stove burner running low: soft gas hiss, the flame sputtering and fluttering weakly, then a small puff as the flame goes out, followed by quiet silence
```

### typing

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 3, "prompt_influence": 0.6}`

```text
Soft, premium laptop keyboard typing: individual light keystrokes at a steady natural pace, clean and close, quiet room, no mouse, no voices
```

### ignition

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 2.2, "prompt_influence": 0.55}`

```text
Gas stove ignition: a crisp piezo click-tick followed by a warm whoomp as a gas flame bursts alight, layered with a deep cinematic sub bass impact and a short bright shimmer tail
```

### riser

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 1.5, "prompt_influence": 0.5}`

```text
Short reverse cymbal riser swelling up quickly into a transition, airy and clean, ending abruptly at its peak
```

### ping

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 1, "prompt_influence": 0.55}`

```text
Single soft, warm interface confirmation tone: a gentle rounded marimba-like ping, pleasant and premium, short decay
```

### land

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 1, "prompt_influence": 0.5}`

```text
Heavy metal gas cylinder landing softly on a padded plinth: a deep, polished, satisfying thud with a short low boom, clean commercial product-reveal hit
```

### whoosh

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 0.8, "prompt_influence": 0.5}`

```text
Fast clean air whoosh for a camera whip pan transition, smooth and modern
```

### clicks

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 1.5, "prompt_influence": 0.5}`

```text
Gas regulator snapping onto a cylinder valve and a hose clamp clicking shut: crisp metallic clicks, close and clean
```

### pop

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 0.5, "prompt_influence": 0.55}`

```text
Tiny soft UI pop, like a bubble appearing on a phone screen, rounded and friendly
```

### ambience

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 4, "prompt_influence": 0.45}`

```text
Warm late-afternoon residential doorstep ambience in an African city: gentle birdsong, a soft breeze in leaves, very distant street life, calm and pleasant, no voices close by
```

### mouse

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 0.6, "prompt_influence": 0.55}`

```text
Single crisp computer mouse click, close and clean
```

### kalimba

- Model: `eleven_text_to_sound_v3`
- Parameters: `{"duration_seconds": 2, "prompt_influence": 0.6}`

```text
Three bright ascending kalimba notes, warm and joyful, a short melodic sonic logo signature with a gentle natural decay
```

## Voice-over (v1.2; v1.1 takes archived in `audio/source/vo/v1_1/`)

Verbatim TTS prompts, voice and model are listed in `09_VO_SCRIPT.md` (section « Takes generated »).
