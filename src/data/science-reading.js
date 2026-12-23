// Editorial fact and, where present, an object-specific evidence note.
const entries = [
  [
    "sun",
    "Sunlight takes about eight minutes to reach Earth.",
    "Spectral absorption lines reveal elements in the photosphere; helioseismology probes below it through wave frequencies. Neither is a direct image of the core."
  ],
  [
    "mercury",
    "One sunrise to the next takes about 176 Earth days, twice as long as Mercury’s year.",
    "Mercury’s 3:2 spin–orbit resonance means it rotates three times for every two trips around the Sun. Radar and spacecraft observations distinguish its rotation period from its solar day."
  ],
  [
    "venus",
    "The clouds of Venus can circle the planet in just a few Earth days, even though the solid planet turns very slowly.",
    "Doppler tracking and cloud features reveal atmospheric super-rotation. Radar penetrates the clouds and images the solid surface; radar brightness is not the same thing as elevation."
  ],
  [
    "earth",
    "Over two-thirds of Earth is covered by ocean. Ships can make maps of the hidden seafloor using sound.",
    "Satellite altimetry can infer broad seafloor structures from the ocean surface; shipborne sonar measures depth more directly. Their maps have different resolutions."
  ],
  [
    "moon",
    "A footprint on the Moon doesn’t wash away in rain. Micrometeorite impacts slowly disturb it instead.",
    "Crater counts give relative ages. Radiometric ages from the Apollo and Luna samples help calibrate the relationship, but it varies in detail by terrain and impact history."
  ],
  [
    "mars",
    "At the bottom of the Hellas basin, you’d stand kilometres below Mars’s reference elevation, even though Mars has no sea level.",
    "The Mars Orbiter Laser Altimeter timed laser pulses there and back to measure range. Combining range with the spacecraft’s position gives surface radius. Subtracting the radius of the areoid, a gravity-based reference surface, gives elevation. Water-shaped landforms do not on their own show how long Mars stayed wet."
  ],
  [
    "asteroid-belt",
    "The first asteroid ever discovered, Ceres, is also a dwarf planet.",
    "Asteroid families are inferred by clustering orbital elements and then checked with colours and spectra. Gaps in the belt reflect resonances with Jupiter, not empty rings with rigid edges."
  ],
  [
    "ceres",
    "Some bright patches on Ceres are salty leftovers, not snow.",
    "Dawn measured visible and infrared spectra consistent with carbonate-rich deposits. The detections support brine transport without proving that a liquid ocean exists today."
  ],
  [
    "jupiter",
    "Jupiter is so wide that about eleven Earths would fit across its diameter.",
    "Juno’s Doppler tracking constrains Jupiter’s gravity field. Its inferred internal structure depends on how hydrogen and helium behave under extreme pressure."
  ],
  [
    "io",
    "High-speed eruptions can loft material hundreds of kilometres on Io, where gravity is weak and there is almost no atmosphere.",
    "Io’s orbital resonance with Europa and Ganymede helps maintain its eccentricity. Changing tidal deformation dissipates energy as heat; hotspots and plumes reveal the result, not how the heat is distributed inside."
  ],
  [
    "europa",
    "The ice is streaked with reddish-brown lines that can cross for hundreds of kilometres.",
    "Galileo measured a changing magnetic signal consistent with a conducting salty ocean. Its thickness, chemistry and the details of the overlying ice remain uncertain."
  ],
  [
    "ganymede",
    "This moon makes its own magnetic field, unlike any other moon yet known.",
    "Galileo measured an intrinsic magnetic field. Hubble observations of auroral motion support a conductive subsurface ocean; the field and the ocean are separate inferences."
  ],
  [
    "callisto",
    "Its huge Valhalla impact scar has rings spreading out like ripples.",
    "Crater saturation makes very old surfaces hard to date precisely. A possible conducting layer is inferred from Galileo magnetometer data, not photographed."
  ],
  [
    "saturn",
    "Saturn’s rings stretch far across space, but much of the main ring system is only tens of metres thick.",
    "Stellar occultations resolve differences in optical depth. Waves in the disk also respond to moons and vibrations inside Saturn, allowing a form of planetary seismology."
  ],
  [
    "enceladus",
    "Some of the ice sprayed out by Enceladus helps make Saturn’s cloudy E ring.",
    "Cassini flew through plume material and detected salts and other compounds. This samples material from the moon indirectly; it is not a detection of life."
  ],
  [
    "titan",
    "On Titan it can rain methane instead of water.",
    "Cassini radar mapped dark smooth lakes through Titan’s haze. Huygens sampled the atmosphere directly and photographed the landing area, but it did not land in one of the polar seas."
  ],
  [
    "uranus",
    "Uranus spins almost on its side while orbiting the Sun, with its axis pointing in nearly the same direction in space, so its poles take turns having very long summers.",
    "An obliquity near 98° explains the extreme seasons. A giant collision is one possible origin of the tilt, but the tilt alone can’t tell us which history is correct."
  ],
  [
    "neptune",
    "Neptune was predicted from the way Uranus moved before it was first identified through a telescope.",
    "Atmospheric wind speeds are inferred from cloud motions relative to an adopted rotation period. Different dark storms are separate transient features."
  ],
  [
    "triton",
    "Triton goes around Neptune backwards compared with the planet’s spin.",
    "Its retrograde orbit makes capture a strong interpretation. Voyager 2 imaged dark plumes, but their drivers and the present-day interior are still debated."
  ],
  [
    "pluto",
    "Pluto’s famous heart includes a huge plain of nitrogen ice that can slowly flow.",
    "New Horizons images show polygonal terrain consistent with convection of nitrogen ice. Surface activity does not by itself prove what lies beneath the ice shell."
  ],
  [
    "haumea",
    "Haumea spins so fast that it is stretched into an oval, and it has a thin ring.",
    "A stellar occultation sampled the projected shape and revealed a ring. Estimates of three-dimensional shape depend on orientation, rotation and supporting data."
  ],
  [
    "makemake",
    "Makemake’s moon is so dark and faint beside it that it was difficult to pick out even with Hubble.",
    "Reflectance spectra support surface methane ice. An occultation constrains a global atmosphere at the time of observation, not every possible local or seasonal atmosphere."
  ],
  [
    "eris",
    "Eris helped spark the debate that changed Pluto from planet to dwarf planet.",
    "The orbit of the moon Dysnomia constrains the system mass; occultations provide a separate size estimate. Those measurements are used together to infer density."
  ],
  [
    "kuiper-belt",
    "Arrokoth looks like two flatter lumps joined at a neck.",
    "Arrokoth’s shape and surface provide evidence for a gentle merger. It is one sampled object, not proof that every Kuiper Belt body formed the same way."
  ],
  [
    "oort-cloud",
    "Long-period comets may bring us pieces from a cloud too faint to see directly.",
    "Long-period comet orbits motivate a distant reservoir; its total mass and outer boundary are model-dependent. Crossing the heliopause is not the same as reaching the Oort Cloud."
  ],
  [
    "milky-way",
    "Every unaided-eye star you can pick out individually on a typical night belongs to our own galaxy.",
    "Parallax and proper-motion measurements from Gaia map nearby stars in three dimensions. Dust obscures parts of the disk, so the galaxy’s global structure also relies on infrared and radio surveys."
  ],
  [
    "andromeda",
    "The fuzzy smudge you see tonight shows Andromeda as it was roughly 2.5 million years ago.",
    "Cepheid variables and other standard candles estimate distance. Predictions of a future close encounter with the Milky Way depend on measured transverse velocities and masses."
  ],
  [
    "whirlpool",
    "One spiral arm seems to lead right to its little companion galaxy.",
    "Tidal-interaction models and observations link the companion to the prominent spiral structure. Hubble colours also depend on filters and processing, so a colour is not a direct measurement of age."
  ],
  [
    "orion-nebula",
    "Some baby stars in the Orion Nebula are surrounded by little disks where planets could grow.",
    "Images and spectra reveal externally illuminated discs and ionised gas. The presence of a disc does not establish that planets have already formed."
  ],
  [
    "sirius",
    "Sirius is actually a pair: the bright star has a tiny white-dwarf companion.",
    "The orbit constrains dynamical masses. Sirius B’s spectrum and luminosity distinguish it as a compact stellar remnant, not a faint normal star."
  ],
  [
    "betelgeuse",
    "Betelgeuse faded dramatically in 2019–20 and then brightened again.",
    "Spatial and spectral data support surface cooling and dust in the Great Dimming. The event did not provide a reliable date for the star’s eventual supernova."
  ],
  [
    "proxima-centauri",
    "The star nearest the Sun is too dim for unaided eyes, but can suddenly flare.",
    "Flares are recorded at several wavelengths. Habitability near an active red dwarf depends in part on the atmosphere and its response, not just orbital temperature."
  ],
  [
    "polaris",
    "Earth’s axis slowly wobbles, so Polaris won’t always be the North Star.",
    "Precession shifts the direction of the north celestial pole over millennia. Polaris itself is also a pulsating Cepheid in a multiple-star system."
  ],
  [
    "vega",
    "Vega has a ring of dusty rubble that infrared telescopes can see.",
    "Infrared excess indicates dust heated by the star; the shape of the debris belt constrains, but does not by itself reveal, possible planets."
  ],
  [
    "proxima-b",
    "A year on Proxima b lasts only about eleven Earth days.",
    "The Doppler wobble yields an orbital period and minimum mass, not a surface image or proof of an atmosphere. Orbital inclination affects the true mass."
  ],
  [
    "trappist-1e",
    "Seven roughly Earth-sized planets are packed around its tiny star.",
    "Transit depths constrain size relative to the host star; transit-timing variations help estimate masses. Whether this particular planet retains an atmosphere is a separate question."
  ],
  [
    "wasp-96b",
    "Light passing through this hot planet’s sky carries a water-vapour fingerprint.",
    "Transmission spectroscopy compares starlight in and out of transit. A wavelength-dependent transit depth probes a thin limb, not a global inventory or liquid water."
  ],
  [
    "51-pegasi-b",
    "The discovery that won a Nobel Prize was a giant planet with a year of about four days.",
    "Periodic Doppler shifts revealed a close-in giant orbiting a Sun-like star. A close-in orbit challenges simple in-place formation pictures; migration is an interpretation."
  ],
  [
    "sagittarius-a",
    "Stars near the Milky Way’s centre race around an object we cannot see directly in ordinary light.",
    "Stellar orbits pin down a compact mass of about four million Suns. The EHT’s bright radio ring traces hot plasma and light bending around a shadow, not a lit surface."
  ],
  [
    "wormhole",
    "A wormhole might make a great shortcut in a story, but nobody has found one.",
    "Some spacetime models admit wormhole geometries under particular assumptions. That is not observational evidence for a traversable wormhole or a method for making one."
  ],
  [
    "alpha-centauri",
    "The two bright neighbours that look like one star take about eighty years to circle one another.",
    "Astrometry tracks the apparent orbit; Doppler spectra give line-of-sight velocities. Combining them with distance yields stellar masses, independent of possible planet signals."
  ],
  [
    "barnards-star",
    "On sky photographs taken decades apart, Barnard’s Star visibly changes position against its neighbours.",
    "Proper motion is angular drift. Radial velocity instead measures motion toward or away from us; with distance they yield space velocity."
  ],
  [
    "sirius-b",
    "Sirius B packs roughly the Sun’s mass into a body about the size of Earth.",
    "Binary dynamics constrain mass. Temperature and luminosity constrain radius; electron degeneracy pressure explains how such a compact white dwarf supports itself."
  ],
  [
    "canopus",
    "Canopus is so bright that spacecraft have used it as a navigation reference.",
    "Apparent brightness measures received light. Estimating luminosity also requires distance, not simply its brightness rank."
  ],
  [
    "arcturus",
    "Arcturus looks orange because its surface is cooler than the Sun’s, even though the star is much larger.",
    "Interferometry estimates angular diameter; combining it with a distance gives physical radius without relying on its orange colour."
  ],
  [
    "aldebaran",
    "It looks as if Aldebaran sits in a star cluster, but it is actually in front of the Hyades.",
    "Parallaxes separate the foreground star from the Hyades. Actual cluster members share distance and motion, not merely the same patch of sky."
  ],
  [
    "rigel",
    "Blue-white Rigel is much hotter at its visible surface than orange-red Betelgeuse.",
    "Absorption lines and the spectrum constrain a hot photosphere. Temperature and physical size are distinct inputs to its luminosity."
  ],
  [
    "antares",
    "The name Antares points to its red colour: it was seen as a rival to Mars.",
    "Interferometry resolves its extended atmosphere. Diameter measured at one wavelength may differ from a diameter measured in a molecular absorption band."
  ],
  [
    "uy-scuti",
    "How big is a star with a fuzzy edge? UY Scuti’s size depends on how and where you measure it.",
    "Angular size and distance are both needed for physical radius. A dusty pulsating atmosphere makes the apparent edge wavelength-dependent."
  ],
  [
    "algol",
    "Algol regularly dims because one star passes in front of the other from our viewpoint.",
    "Light-curve dips time the eclipses. Combining them with Doppler velocities helps infer orbital geometry and stellar sizes."
  ],
  [
    "mira",
    "Mira brightens and fades so much that it can go from visible by eye to requiring a telescope.",
    "Its outer layers expand and contract. Visible brightness changes combine variation in temperature, radius and absorption by molecules."
  ],
  [
    "delta-cephei",
    "Its pulsing helped give astronomers a way to measure distances far beyond the Solar System.",
    "Cepheid periods correlate with luminosity. Calibration, dust and chemical composition matter when using the relationship as a distance indicator."
  ],
  [
    "eta-carinae",
    "Its great nineteenth-century outburst made it briefly one of the brightest stars in the night sky.",
    "Light scattered off dust reaches Earth late. Spectra of those light echoes probe an eruption that predated modern instruments."
  ],
  [
    "supernova-1987a",
    "Detectors on Earth caught a burst of neutrinos before the exploding star was first spotted in visible light.",
    "A brief neutrino burst probed the collapsing core before visible discovery. The later brightening of surrounding rings traces interactions of debris with existing material."
  ],
  [
    "sixty-one-cygni",
    "This double star was an early milestone in measuring how far a star is by parallax.",
    "Earth’s orbit produces a yearly geometric shift. It must be separated from the steadier motion of the stars across the sky."
  ],
  [
    "fifty-one-pegasi",
    "Astronomers worked out that this star had a planet by watching its light shift as it wobbled.",
    "Doppler shifts recover the orbital period. Without an inclination measurement, the result is a lower bound on the planet mass."
  ],
  [
    "trappist-1",
    "All seven known planets circle closer to their star than Mercury does to the Sun.",
    "Transit depths constrain relative sizes; timing shifts reveal the planets tugging on one another. Confirming an atmosphere requires different data."
  ],
  [
    "methuselah-star",
    "It got its nickname because age estimates made it one of the oldest known nearby stars, not because it predates the universe.",
    "Parallax constrains luminosity; composition and stellar evolution models then constrain age. The uncertainty is essential when comparing it with cosmic age."
  ],
  [
    "first-pulsar",
    "The first pulsar’s radio pulses were so regular that its discoverers jokingly called it LGM, for “little green men.”",
    "Regular radio pulses reveal rotation: the beam sweeps past Earth, rather than the whole neutron star flashing on and off."
  ],
  [
    "large-magellanic-cloud",
    "A supernova seen in 1987 exploded in this neighbouring galaxy.",
    "Astronomers compared visible, radio and neutrino signals from Supernova 1987A from the same event. Different signals probed different physical regions."
  ],
  [
    "small-magellanic-cloud",
    "A bridge of gas connects this galaxy to the Large Magellanic Cloud.",
    "Radio observations of neutral hydrogen map the Magellanic Bridge. Its stellar populations are a separate clue to its formation history."
  ],
  [
    "sagittarius-dwarf",
    "Our galaxy’s gravity has pulled some of its stars into long streams.",
    "Motions and chemistry help separate stream stars from unrelated stars. The stream’s shape also constrains the Milky Way’s gravitational field."
  ],
  [
    "triangulum",
    "Its huge star nursery NGC 604 is visible in detailed telescope images.",
    "Ionised hydrogen highlights young massive stars near NGC 604. That emission traces recent star formation, not total stellar mass."
  ],
  [
    "bodes-galaxy",
    "Its spiral structure and nearby Cigar Galaxy make a striking pair in the same area of sky.",
    "Radio maps of neutral hydrogen find bridges and debris in the M81 group. They provide evidence of interaction beyond apparent closeness."
  ],
  [
    "cigar-galaxy",
    "The Cigar Galaxy is sprouting huge glowing streams of gas above and below its disk.",
    "Optical line shifts and X-ray images trace different parts of its outflow. Bright emission is not by itself a measurement of the total outflow mass."
  ],
  [
    "centaurus-a",
    "A dark lane of dust cuts across the galaxy’s bright middle.",
    "Radio observations reveal jets and lobes from an active nucleus. The dark foreground dust lane comes from visible-light imaging."
  ],
  [
    "sombrero",
    "The Sombrero’s apparent brim is a dusty disk viewed almost edge-on.",
    "Infrared and visible images trace dust and stars differently. Both the disk seen almost edge-on and the central bulge contribute to the apparent shape."
  ],
  [
    "ngc-1300",
    "Its spiral arms emerge from the ends of a long central bar.",
    "The bar is a pattern of stars, not a rigid object. Stellar and gas motions test how it affects the flow of matter."
  ],
  [
    "m87",
    "Its central black hole was the first one whose radio shadow was imaged.",
    "Optical starlight, the radio jet and the EHT ring probe very different scales. The ring is not an image of the galaxy’s entire centre."
  ],
  [
    "antennae",
    "The two galaxies’ long tidal tails look like an insect’s antennae.",
    "Encounter simulations reproduce tidal tails. Young clusters are observed directly, but a still image cannot reconstruct a unique three-dimensional orbit."
  ],
  [
    "cartwheel",
    "Its bright ring probably formed from a disturbance when another galaxy passed through.",
    "Gas motions and the distribution of young stars support an expanding-ring interpretation. Astronomers did not directly observe the original encounter."
  ],
  [
    "stephans-quintet",
    "Five galaxies appear close together, but one is much nearer to us than the other four.",
    "Spectra distinguish the foreground galaxy from the more distant group. Apparent separation on the image alone does not establish spatial association."
  ],
  [
    "jades-gs-z14-0",
    "Its light left when the universe was only a few hundred million years old.",
    "Webb spectroscopy measures redshift. The universe’s age when the light was emitted is inferred from a cosmological model."
  ],
  [
    "eagle-nebula",
    "The Pillars of Creation hold young stars that infrared images can reveal through some of the dust.",
    "Infrared passes through some dust more readily than visible light. Comparing wavelengths helps separate embedded young stars from the lit edges of the pillars."
  ],
  [
    "crab-nebula",
    "The pulsar inside spins about thirty times each second.",
    "The radio pulse period and its evolution trace the neutron star. The surrounding diffuse glow includes synchrotron light from fast charged particles in magnetic fields."
  ],
  [
    "ring-nebula",
    "A planetary nebula has nothing to do with planets: the name came from its shape in early telescopes.",
    "Different filters trace different ions, molecules or dust. The apparent ring is a projection; velocity data and morphology help infer the three-dimensional form."
  ],
  [
    "horsehead-nebula",
    "The horse’s head looks dark because it blocks the light of glowing gas behind it.",
    "The silhouette is mainly absorption of brighter background emission, not glowing foreground gas. Infrared shows parts of the cloud hidden in visible light."
  ],
  [
    "carina-nebula",
    "Webb’s “Cosmic Cliffs” image shows an eroded wall of gas and dust, not a mountain range.",
    "Radiation and winds carve the boundary. Webb colours represent infrared filters, not necessarily what human eyes would see."
  ],
  [
    "black-hole-basics",
    "If the Sun were somehow replaced by a black hole of the same mass, Earth’s distant orbit would not suddenly spiral in.",
    "Outside a spherical mass, distant gravity depends on mass and distance. Replacing the Sun with a black hole is a thought experiment, not a prediction of its future."
  ],
  [
    "m87-black-hole",
    "The telescope that imaged its shadow used observatories across Earth like pieces of one planet-sized instrument.",
    "Distant antenna pairs measured radio correlations. The bright ring and central shadow were reconstructed from them and interpreted with relativistic models."
  ],
  [
    "cygnus-x-1",
    "Its X-rays come from outside the event horizon, much of them from hot gas falling toward the black hole.",
    "The visible companion’s orbital velocity helps measure the dark mass. X-ray spectra probe hot accreting material outside the horizon."
  ],
  [
    "gw150914",
    "Two merging black holes revealed themselves by stretching and squeezing space in a pattern detectors could measure.",
    "Laser interferometers measured changing fractional arm lengths. Comparing that chirp with relativistic signal models constrains masses and spins without an optical image."
  ],
  [
    "gaia-bh1",
    "An unseen black hole gives itself away by making a visible star move in an orbit.",
    "Astrometry sees the star wobble; Doppler spectroscopy tests the predicted orbit. The derived unseen mass and absence of matching starlight support the black-hole inference."
  ],
  [
    "big-bang",
    "The Big Bang model describes space itself expanding, not an explosion with a centre somewhere in the sky.",
    "Expansion, the microwave background and light-element abundances support a hot early phase. They do not determine what happened at a putative initial singularity."
  ],
  [
    "light-years",
    "A light-year measures distance, not time, even though it has “year” in its name.",
    "One light-year is light speed in vacuum multiplied by a Julian year, about 9.46 trillion kilometres. At cosmic scales present distance and lookback time need not correspond directly."
  ],
  [
    "solar-system-birth",
    "Meteorites preserve some of the first solids that formed in the young Solar System.",
    "Radiometric dating of primitive inclusions estimates when the earliest solids formed. It does not give every planet’s final assembly date."
  ],
  [
    "first-stars",
    "Astronomers think the first stars mostly began with hydrogen and helium, before generations of stars made many heavier elements.",
    "Low-metallicity stars and distant spectra constrain models. Extremely little metal is not automatically proof of membership in the very first, primordial generation."
  ],
  [
    "finding-exoplanets",
    "A planet can make its star look slightly dimmer each time it crosses in front of it.",
    "For an ideal uniform stellar disk, transit depth is approximately the squared planet-to-star radius ratio. Blends, limb darkening and starspots can modify it."
  ],
  [
    "cosmic-web",
    "On the largest scales, galaxies trace filaments around enormous empty-looking regions.",
    "Galaxy redshift surveys trace filaments and voids. Individual galaxies’ velocities distort the apparent along-sight distances inferred from redshift."
  ],
  [
    "dark-matter",
    "Astronomers map where unseen mass may lie by looking at how it bends the light of more distant objects.",
    "Lensing, galaxy dynamics and the microwave background provide separate evidence for gravitating matter. None by itself identifies the underlying particle."
  ],
  [
    "dark-energy",
    "Faraway stellar explosions provided evidence that cosmic expansion is accelerating.",
    "Standardised Type Ia supernova brightness versus redshift tests the expansion history. Evidence of acceleration is not an identification of its physical cause."
  ]
];
export const SCIENCE_PROFILES = Object.fromEntries(entries.map(([id,fact,evidence])=>[id,{fact,evidence}]));
const methods = {
 star: 'How we know: spectra and brightness are observables; mass, age and composition are inferred from them and, where available, from a companion’s orbit or a measured distance.',
 galaxy: 'How we know: images trace the light; spectra reveal redshifts and motions. Mass, distance and past interactions require additional observations or models.',
 nebula: 'How we know: narrow spectral emission lines identify excited gases. Image colours may represent filters, and a photograph is a projection of a three-dimensional cloud.',
 blackhole: 'How we know: orbital motions, radiation from surrounding matter or gravitational waves can reveal a compact object. They probe different properties; an image does not show inside the event horizon.',
 idea: 'Scientific status: distinguish observations from the physical models used to explain them. An illustration is not evidence.'
};
export function objectScience(entry) {
  const profile = SCIENCE_PROFILES[entry.id] ?? {};
  return {fact:profile.fact ?? entry.little?.wow, evidence:profile.evidence ?? entry.evidence ?? methods[entry.group]};
}
