# Consistency / generation log (v2 — corrected single-channel anchor)

Same corrected anchor + identical per-era prompt fed to both models.
Seed 7 for FLUX; Nano Banana Pro non-seeded.

- nanobanana · era 1 taino-riverlands (1450) · 3193KB · 26s
- flux · era 1 taino-riverlands (1450) · 2472KB · 43s
- nanobanana · era 2 contact-founding (1498) · 3619KB · 24s
- nanobanana · era 3 ovando-grid-sugar (1540) · 3344KB · 26s
- flux · era 2 contact-founding (1498) · 2497KB · 41s
- nanobanana · era 4 fortress-stagnation (1690) · 3107KB · 23s
- flux · era 3 ovando-grid-sugar (1540) · 2291KB · 37s
- nanobanana · era 5 french-haitian-unification (1822) · 3322KB · 25s
- nanobanana · era 6 young-republic (1870) · 3260KB · 26s
- flux · era 4 fortress-stagnation (1690) · 2418KB · 38s
- nanobanana · era 7 breaking-the-walls (1910) · 3172KB · 23s
- flux · era 5 french-haitian-unification (1822) · 2225KB · 37s
- nanobanana · era 8 ciudad-trujillo (1955) · 3227KB · 24s
- nanobanana · era 9 upheaval-concrete-boom (1965) · 3105KB · 23s
- nanobanana · era 10 democracy-urban-explosion (1992) · 3246KB · 26s
- flux · era 6 young-republic (1870) · 2373KB · 59s
- nanobanana · era 11 new-millennium (2009) · 3227KB · 23s
- nanobanana · era 12 modern-megacity (2024) · 3300KB · 24s
- flux · era 7 breaking-the-walls (1910) · 2291KB · 41s
- flux · era 8 ciudad-trujillo (1955) · 2406KB · 40s
- flux · era 9 upheaval-concrete-boom (1965) · 2415KB · 36s
- flux · era 10 democracy-urban-explosion (1992) · 2265KB · 38s
- flux · era 11 new-millennium (2009) · 2396KB · 36s
- flux · era 12 modern-megacity (2024) · 2265KB · 39s

## Anchor correction (v2)
First anchor (v1) let the model imply a forked river wrapping the fortress promontory — geographically
wrong; the real Ozama is a single unbroken channel. Re-grounded the anchor on the real single-channel
aerial with an explicit "one channel, fortress on solid west bank, not an island" instruction, then
regenerated all 12 eras for both models from the corrected anchor. Quality held; geography now correct.
