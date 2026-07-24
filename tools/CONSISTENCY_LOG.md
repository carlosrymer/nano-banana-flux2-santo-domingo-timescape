# Consistency / generation log (v3 — orientation-corrected anchor)

Looking SOUTH to the Caribbean: west bank (Colonial Zone, Fortaleza, high-rises) on RIGHT;
east bank (Villa Duarte, flat cross-shaped Faro a Colon) on LEFT; single channel to the sea.
Same anchor + identical per-era prompt to both models. Seed 7 for FLUX.

- nanobanana · era 1 taino-riverlands (1450) · 3311KB · 24s
- flux · era 1 taino-riverlands (1450) · 2629KB · 39s
- nanobanana · era 2 contact-founding (1498) · 3231KB · 23s
- nanobanana · era 3 ovando-grid-sugar (1540) · 3617KB · 26s
- flux · era 2 contact-founding (1498) · 2587KB · 49s
- nanobanana · era 4 fortress-stagnation (1690) · 3256KB · 26s
- nanobanana · era 5 french-haitian-unification (1822) · 3211KB · 23s
- flux · era 3 ovando-grid-sugar (1540) · 2506KB · 38s
- nanobanana · era 6 young-republic (1870) · 3315KB · 23s
- flux · era 4 fortress-stagnation (1690) · 2537KB · 38s
- nanobanana · era 7 breaking-the-walls (1910) · 3244KB · 21s
- nanobanana · era 8 ciudad-trujillo (1955) · 3267KB · 24s
- flux · era 5 french-haitian-unification (1822) · 2463KB · 38s
- nanobanana · era 9 upheaval-concrete-boom (1965) · 3405KB · 25s
- nanobanana · era 10 democracy-urban-explosion (1992) · 3163KB · 24s
- flux · era 6 young-republic (1870) · 2354KB · 47s
- nanobanana · era 11 new-millennium (2009) · 3645KB · 23s
- nanobanana · era 12 modern-megacity (2024) · 3242KB · 23s
- flux · era 7 breaking-the-walls (1910) · 2226KB · 36s
- flux · era 8 ciudad-trujillo (1955) · 2277KB · 37s
- flux · era 9 upheaval-concrete-boom (1965) · 2466KB · 37s
- flux · era 10 democracy-urban-explosion (1992) · 2306KB · 38s
- flux · era 11 new-millennium (2009) · 2359KB · 36s
- flux · era 12 modern-megacity (2024) · 2489KB · 42s
- nanobanana · era 9 upheaval-concrete-boom (1965) · 3250KB · 24s
- flux · era 9 upheaval-concrete-boom (1965) · 2405KB · 57s
- nanobanana · era 11 new-millennium (2009) · 3241KB · 24s
- flux · era 11 new-millennium (2009) · 2519KB · 40s

## Per-era fix (v4): Upheaval (1965) & New Millennium (2009)
Both eras had drifted — their prompts named a bridge/metro viaduct (which is actually UPRIVER,
behind the fixed vantage), so both models reoriented to look upriver at the bridge instead of
south to the open sea (New Millennium also mirrored). Rewrote those two prompts to reinforce the
south-facing vantage (Fortaleza/Colonial Zone on the right, open Caribbean ahead) and to forbid a
bridge spanning the river. Regenerated just those two eras for both models; now consistent.
