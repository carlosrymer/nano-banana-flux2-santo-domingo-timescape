// Per-era photoreal edit prompts. Each transforms the FIXED anchor frame back in time,
// holding camera + river/promontory geometry constant. Derived from the historical timeline
// in data/eras.json (same 12 eras as the Kimi K3 build).

export const BASE = `This is an aerial oblique photograph of the mouth of the Ozama River in Santo Domingo,
Dominican Republic, taken from a fixed drone position. Re-render the SAME scene from the EXACT same camera
angle, altitude, framing and horizon line, keeping the river channel and the rocky fortress promontory in
the identical position and shape — but show the landscape as it truly appeared in the year and era below.
Photorealistic, natural tropical light, documentary aerial photography, high detail, no text, no labels,
no watermark. Keep the geography identical; change ONLY the built environment, boats, vegetation and land
use to match the era:`;

export const ERA_PROMPTS = {
  "taino-riverlands":
    "Year 1450, pre-Columbian Taíno era. Remove ALL European structures — no fortress, no city. Both banks and the promontory are covered in lush tropical dry forest and royal palms, with red mangrove fringes along the calm estuary. On the near bank, a small Taíno village of round palm-thatch bohío huts around a cleared earthen plaza with garden plots; a few slender dugout canoes on the water. Pristine, green, wild, no stone anywhere.",
  "contact-founding":
    "Year 1498, first Spanish contact. Still overwhelmingly wild forest and mangrove estuary, but a small raw settlement of timber and thatch huts behind a rough wooden stockade on the far bank; two wooden Spanish caravel sailing ships anchored in the river mouth. No stone fortress or city yet — the last green frame before the grid.",
  "ovando-grid-sugar":
    "Year 1540, early colonial boom. The stone Fortaleza Ozama stands newly built and pale on the promontory. Behind it a small early grid town of whitewashed coral-stone buildings with terracotta roofs and a stone cathedral; cleared fields and a couple of water-powered sugar mills inland; several wooden galleons at anchor. Surrounding land half-cleared with remaining dry forest. No modern buildings.",
  "fortress-stagnation":
    "Year 1690, fortress-town stagnation. A weathered walled colonial town behind grey stone ramparts, the Fortaleza and cathedral tower prominent; a quiet modest port with only a few small sailing craft; the surrounding land reverted to scrubby cattle-ranch land and secondary forest. Faded, provincial, late 17th century, no modern structures.",
  "french-haitian-unification":
    "Year 1822. The same small weathered colonial town, neglected and poor; low grey stone buildings, the old city walls, the cathedral; a sleepy river with a handful of small sailing boats; simple agrarian countryside all around. Early 19th century, no industry, no modern buildings.",
  "young-republic":
    "Year 1870, the young republic. A small, half-ruined provincial town of modest wood and stone buildings with some vine-covered colonial ruins; the Fortaleza weathered; log rafts and small two-masted schooners on the river; hardwood-log booms; sun-bleached, poor, sparse. Late 19th century.",
  "breaking-the-walls":
    "Year 1910, belle-époque. A modest town spreading a little beyond the old walls with pastel low buildings and street lamps; a low iron truss bridge across the Ozama upriver; steamships trailing smoke at a working port; telegraph poles. Early 20th century, still low-rise.",
  "ciudad-trujillo":
    "Year 1955, mid-century 'Ciudad Trujillo'. A modernizing city of white low-rise rationalist buildings and wide boulevards, a waterfront Malecón promenade with 1950s automobiles; the restored colonial zone in the foreground; a new steel suspension bridge across the Ozama upriver. No glass high-rise towers yet.",
  "upheaval-concrete-boom":
    "Year 1965. Keep the SAME south-facing vantage as the reference: the stone Fortaleza and Colonial Zone on the RIGHT (west) bank, the single river channel opening to the OPEN CARIBBEAN SEA on the horizon straight ahead. A 1960s city in a raw concrete construction boom — blocky mid-rise concrete apartment blocks, construction cranes and faint cement haze on the right/west side behind the colonial core; the first informal barrios climbing the east (left) bank. No glass high-rise towers yet. IMPORTANT: do NOT show a large bridge spanning the river and do NOT turn the camera upriver toward inland hills — the Duarte bridge is far upriver, behind this viewpoint, and must not appear.",
  "democracy-urban-explosion":
    "Year 1992. A denser late-20th-century city of concrete mid-rise; the enormous low cross-shaped Faro a Colón monument set back on the east bank; dense informal barrios packed steeply down the east riverbank to the water's edge; a visibly dirtier river; a modest emerging skyline. Early 1990s.",
  "new-millennium":
    "Year 2009. Keep the SAME south-facing vantage as the reference: the stone Fortaleza and Colonial Zone on the RIGHT (west) bank, the single river channel opening to the OPEN CARIBBEAN SEA on the horizon straight ahead. An early-2000s modernizing capital — the first clusters of glass-and-concrete high-rise towers rising on the right/west side behind the colonial core; dense informal barrios on the east (left) bank; a visibly polluted brown-green river with patches of floating trash and green water-hyacinth mats. IMPORTANT: do NOT show a large bridge or elevated highway/metro viaduct spanning the river, and do NOT turn the camera upriver toward inland hills — keep the open sea ahead.",
  "modern-megacity":
    "Year 2024, present-day megacity. The full modern Distrito Nacional skyline of glass towers, dense city on both banks, port cranes; small red cable-car (teleférico) cabins on a cable crossing the river upriver; a floating trash-barrier boom at the polluted river mouth; the preserved terracotta-roofed colonial zone and the stone Fortaleza prominent in the foreground. Today.",
};

export function eraPrompt(id) {
  return `${BASE}\n\n${ERA_PROMPTS[id]}`;
}
