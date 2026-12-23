// Supplemental destinations and a short course in stellar classification.
// Models, telemetry, telescope images and artistic visualisations are distinct.
const nasa = (title, path) => ({ title: `NASA: ${title}`, url: `https://science.nasa.gov${path}` });
const external = (title, url) => ({ title, url });
const messier = (number) => nasa(`Hubble’s Messier ${number}`, `/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-${number}/`);
const typeSource = nasa('Stellar types and evolution', '/universe/stars/types/');
const spectraSource = nasa('Stellar spectra, OBAFGKM', '/image-article/apod-2001-may-30-stellar-spectral-types-obafgkm/');
const dwarfSource = nasa('Planets and the five recognised dwarf planets', '/solar-system/planets/');
const red = ['#ffe3b6','#c66147','#602a36'];
const blue = ['#fbfdff','#98beff','#4055af'];
const gold = ['#fff5ce','#e4a568','#74527b'];
const pale = ['#f5ebd9','#a7b2ce','#555875'];
const galaxySwatch = ['#fff5dc','#9d96eb','#453275'];

const photo = (id, alt, credit, source) => ({ src: `media/explorer/${id}.webp`, alt, credit, source });
const entry = (group, swatch, item) => {
  const { text, wow, ...fields } = item;
  return {
    region: group === 'candidate' ? 'solar' : 'deep',
    group,
    shape: { candidate: 'sphere', star: 'star', galaxy: 'galaxy' }[group],
    atlasOnly: true,
    swatch,
    ...fields,
    little: { text, wow },
  };
};

const sednaImage = nasa('Sedna discovery frames', '/photojournal/sedna-discovery-image/');
const gonggongImage = nasa('Hubble images of Gonggong and Xiangliu', '/asset/hubble/moon-around-the-dwarf-planet-2007-or10/');
const fomalhautImage = nasa('Fomalhaut’s debris belts with Webb MIRI', '/asset/webb/fomalhaut-dusty-debris-disk-miri-image/');
const wrImage = nasa('WR 124 in mid-infrared', '/asset/webb/wr-124-miri-image/');
const crabImage = nasa('The Crab Nebula with Spitzer, Hubble and Chandra', '/asset/hubble/crab-nebula-2/');
const zetaImage = nasa('Zeta Oph’s bow shock, from Spitzer', '/image-article/apod-2024-january-4-zeta-oph-runaway-star/');
const m101Image = nasa('Hubble’s face-on image of M101', '/image-detail/m101/');
const m64Image = nasa('Hubble’s image of the dust band in M64', '/asset/hubble/dust-band-around-the-nucleus-of-black-eye-galaxy-m64/');
const m83Image = nasa('Hubble’s mosaic of M83', '/asset/hubble/galaxy-m83/');
const ngc253Image = nasa('Dust and new stars in NGC 253', '/asset/hubble/edge-on-spiral-galaxy-ngc-253-behind-a-dusty-veil-lies-a-cradle-of-star-birth/');
const ngc4565Image = nasa('The Needle Galaxy, edge-on and up close', '/missions/hubble/hubble-sees-the-needle-galaxy-edge-on-and-up-close/');
const ngc7742Image = external('ESA/Hubble: Sunny Side Up', 'https://esahubble.org/images/opo9828a/');
const hoagImage = nasa('Hubble image of Hoag’s Object', '/image-detail/idl-tiff-file-43/');

export const explorerEntries = [
  entry('candidate', red, {
    id: 'sedna', name: 'Sedna', atlasOnly: false,
    visualNote: 'Orbit and world are schematic; no image resolves Sedna’s surface.', aliases: ['90377', '2003 VB12', 'sednoid', 'dwarf planet candidate'],
    kind: 'Detached world · dwarf planet candidate',
    text: 'Sedna is a cold world on an enormous oval path around the Sun.',
    wow: 'Astronomers estimate that one orbit takes roughly 12,000–13,000 Earth years. Nobody has watched a full lap.',
    junior: 'Even at its closest, Sedna is about 76 times farther from the Sun than Earth is. The fitted orbit takes it roughly 1,000 times as far from the Sun as Earth is. It has a red tint, but no spacecraft has examined its surface.',
    teen: 'Sedna’s orbit is highly eccentric and detached: it never comes near Neptune. That makes it a clue to early Solar System dynamics. Encounters with passing stars in the Sun’s birth cluster and perturbations by other distant bodies are ideas, not settled explanations. It is not one of the five IAU-recognised dwarf planets.',
    history: 'Mike Brown, Chad Trujillo and David Rabinowitz found Sedna in 2003 images taken at Palomar. Earlier photos let them refine its orbit; the discovery was announced in 2004.',
    evidence: 'The discovery frames show a moving point, not a resolved landscape. Astrometry across years constrains the elongated orbit. An inner Oort Cloud origin is proposed, not established.',
    facts: [['Status','Dwarf planet candidate'],['Closest to Sun','About 76 AU'],['Farthest from Sun','Roughly 1,000 AU (orbit fit)'],['Orbital period','Roughly 12,000–13,000 Earth years (estimate)'],['Surface appearance','Red tint in reflected light'],['Known moons','None confirmed']],
    sources: [sednaImage, nasa('Solar System distances and orbits', '/learn/basics-of-space-flight/chapter1-1/'), external('Brown et al.: Sedna discovery and orbit', 'https://doi.org/10.1086/422095'), external('NASA/JPL: Sedna small-body orbit fit', 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=90377'), dwarfSource],
    image: photo('sedna','A sequence of discovery frames showing Sedna shifting against background stars','NASA/Caltech',sednaImage),
  }),
  entry('candidate', pale, {
    id: 'quaoar', name: 'Quaoar', aliases: ['50000', 'Weywot', 'dwarf planet candidate'],
    kind: 'Ringed Kuiper Belt world · dwarf planet candidate',
    text: 'This icy world has a little moon and rings. Saturn is not the only world with rings!',
    wow: 'One of Quaoar’s rings lies much farther out than scientists expected a dense ring to survive.',
    junior: 'A star briefly blinked when Quaoar crossed in front of it. Smaller blinks came before and after the main one. Those dips were caused by ring material blocking some of the starlight.',
    teen: 'Quaoar’s first identified ring is about 7.4 Quaoar radii from its centre, beyond the classical Roche limit for plausible ring material. The limit is not a hard universal boundary: particle collisions and orbital resonance may matter. Follow-up occultations revealed an inner ring as well.',
    history: 'Quaoar was discovered in 2002. Observations from 2018–2021, including ESA’s Cheops telescope, supplied evidence for the ring reported in 2023.',
    evidence: 'Ring discoveries relied on timed dips in a background star’s light. Such measurements constrain where material lies, not an image of how it is arranged all the way around.',
    facts: [['Status','Dwarf planet candidate'],['Region','Kuiper Belt'],['Diameter','Roughly 1,100 km'],['Known moon','Weywot'],['Rings','Two detected'],['Discovery year','2002']],
    sources: [nasa('Discovery of a large icy world', '/missions/hubble/hubble-spots-an-icy-world-far-beyond-pluto/'), external('ESA Cheops: The unexpected ring', 'https://www.esa.int/Science_Exploration/Space_Science/Cheops/ESA_s_Cheops_finds_an_unexpected_ring_around_dwarf_planet_Quaoar'), external('CFHT: Quaoar’s two rings', 'https://www.cfht.hawaii.edu/en/news/Quaoar/'), dwarfSource],
  }),
  entry('candidate', red, {
    id: 'gonggong', name: 'Gonggong', aliases: ['225088', '2007 OR10', 'Xiangliu', 'dwarf planet candidate'],
    kind: 'Distant icy world · dwarf planet candidate',
    text: 'Gonggong is a dim, reddish world far beyond Neptune, with its own moon.',
    wow: 'The moon showed up when astronomers went back through pictures Hubble had already taken.',
    junior: 'The moon, named Xiangliu, is the tiny speck beside Gonggong in Hubble’s pictures. Two views taken nearly a year apart helped establish that they travel together.',
    teen: 'Fitting thermal measurements gives an effective diameter of roughly 1,230 km under a modelling assumption about Gonggong’s orientation. Its moon Xiangliu’s orbit independently constrains the system mass and can help test how tides reshape distant binary systems. The data do not show Gonggong’s interior.',
    history: 'A team led by Meg Schwamb discovered Gonggong in 2007 Palomar survey images. The satellite discovery was published in 2017 from archival observations.',
    evidence: 'Repeated imaging and the satellite’s motion support a bound companion. Effective diameter from heat and reflected light depends on model assumptions about orientation and surface properties.',
    facts: [['Status','Dwarf planet candidate'],['Other name','(225088) 2007 OR10'],['Known moon','Xiangliu'],['Effective diameter','Roughly 1,230 km'],['Orbit of moon','Noticeably eccentric'],['Discovery year','2007']],
    sources: [gonggongImage, nasa('Hubble finds Gonggong’s moon', '/missions/hubble/hubble-spots-moon-around-third-largest-dwarf-planet/'), external('Gonggong–Xiangliu orbit and size estimates', 'https://doi.org/10.3847/1538-3881/ac1f91'), dwarfSource],
    image: photo('gonggong','Two Hubble telescope frames with Gonggong and a much fainter Xiangliu; blue tint is assigned','NASA, ESA, C. Kiss (Konkoly Observatory), and J. Stansberry (STScI)',gonggongImage),
  }),
  entry('candidate', pale, {
    id: 'orcus', name: 'Orcus', aliases: ['90482', 'Vanth', 'plutino', 'dwarf planet candidate'],
    kind: 'Plutino · dwarf planet candidate',
    text: 'Orcus takes a very long lap around the Sun. Its moon Vanth takes less than ten days to circle Orcus.',
    wow: 'Every two Orcus years, Neptune completes about three laps around the Sun.',
    junior: 'Orcus and Pluto share the same orbital rhythm with Neptune. Objects in this rhythm are called plutinos. The shared rhythm does not mean Orcus and Pluto take exactly the same path.',
    teen: 'Orcus is in Neptune’s 3:2 mean-motion resonance, with an orbital semimajor axis near 39 AU. Vanth is large for a moon of such a small world. Stellar occultation data gave a diameter of about 443 km if Vanth is approximated by a sphere.',
    history: 'Orcus was identified in 2004. A predicted occultation in 2017 turned into a better measurement of Vanth rather than a measurement of Orcus.',
    evidence: 'Positions measured over time support the 3:2 orbital resonance. Observers at different sites recorded brief star disappearances. Follow-up imaging established that Vanth crossed the sightlines to two separate stars.',
    facts: [['Status','Dwarf planet candidate'],['Orbital family','3:2 Neptune resonance'],['Orbit semimajor axis','About 39 AU'],['Known moon','Vanth'],['Vanth’s orbital period','9.54 days'],['Vanth’s approximate diameter','443 km']],
    sources: [external('Sickafoose et al.: A stellar occultation by Vanth', 'https://www.sciencedirect.com/science/article/pii/S0019103517307996'), dwarfSource],
  }),
  entry('star', blue, {
    id: 'altair', name: 'Altair', aliases: ['Alpha Aquilae', 'Summer Triangle', 'Aquila'],
    kind: 'Fast-spinning A-type main-sequence star',
    text: 'Altair spins so fast its middle bulges out.',
    wow: 'The star is wider across its middle than from pole to pole.',
    junior: 'Altair is one corner of the Summer Triangle, together with Vega and Deneb. The three make a pattern from Earth, but they are nowhere near one another in space.',
    teen: 'Altair is an A-type main-sequence star about 17 light-years away. Rotation lowers effective surface gravity at the equator, so a single temperature is a simplification. Long-baseline interferometry detects the slight change in apparent diameter at different angles across its visible disk.',
    history: 'NASA’s Palomar Testbed Interferometer compared measurements at different angles, providing direct shape evidence for fast rotation.',
    evidence: 'Light combined from separated telescopes made Altair’s outline measurable even though most single instruments see it as a point.',
    facts: [['Distance','About 17 light-years'],['Constellation','Aquila'],['Spectral family','A type'],['Current stage','Core hydrogen fusion'],['Sky pattern','Summer Triangle'],['Shape','Oblate: wider at the equator']],
    sources: [nasa('Altair’s measured shape', '/photojournal/altair/'), nasa('How to find Altair', '/solar-system/skywatching/night-sky-network/summer-triangle-corner-altair/')],
  }),
  entry('star', blue, {
    id: 'deneb', name: 'Deneb', aliases: ['Alpha Cygni', 'Summer Triangle', 'Cygnus'],
    kind: 'Blue-white supergiant',
    text: 'Deneb marks the tail of the Swan constellation. It shines brightly even from very far away.',
    wow: 'Deneb looks similar in brightness to nearby stars, but it gives off vastly more light.',
    junior: 'Deneb, Vega and Altair outline the Summer Triangle. Altair is only about 17 light-years away, while one widely used distance estimate puts Deneb about 2,600 light-years away.',
    teen: 'Deneb’s A-type spectrum indicates temperature, not evolutionary stage: it is a supergiant, whereas Altair and Vega are main-sequence stars. Its inferred luminosity depends strongly on distance, so read published estimates rather than assuming an exact value.',
    history: 'The name Deneb comes from Arabic for “tail”. It marks the swan’s tail in Cygnus and one corner of the modern Summer Triangle asterism.',
    evidence: 'Brightness at Earth alone gives neither actual luminosity nor distance. Spectral features and independent distance estimates are needed to separate them.',
    facts: [['Constellation','Cygnus'],['Spectral family','A type'],['Luminosity class','Supergiant'],['Distance','Roughly 2,600 light-years; estimates vary'],['Sky pattern','Summer Triangle'],['Star-name meaning','Tail']],
    sources: [nasa('How to find Deneb', '/solar-system/skywatching/night-sky-network/summer-triangle-corner-deneb/'), nasa('The Summer Triangle and distance estimates', '/solar-system/skywatching/the-next-full-moon-will-be-the-last-of-four-consecutive-supermoons/'), spectraSource],
  }),
  entry('star', blue, {
    id: 'zeta-ophiuchi', name: 'Zeta Ophiuchi', aliases: ['Zeta Oph', 'ζ Ophiuchi', 'runaway', 'bow shock'],
    kind: 'Hot O-type runaway star',
    text: 'Zeta Ophiuchi moves through space like a ship making a wave.',
    wow: 'Its stellar wind makes a glowing arc that an infrared telescope can see.',
    junior: 'Gas blows out from the star in all directions. As the star moves through an interstellar cloud, the wind runs into gas and dust ahead of it, making a curved shock.',
    teen: 'Zeta Ophiuchi is a hot, massive O star. The infrared bow shock marks where its stellar wind meets surrounding interstellar material. It is consistent with a runaway origin; ejection by the explosion of a former companion is one possible explanation, not a filmed or confirmed event.',
    history: 'Repeated measurements tracked the star’s unusually fast motion. Spitzer later imaged in detail the broad infrared arc that is hard to see in visible light.',
    evidence: 'The arc is measured infrared emission mapped into visible colours. Its colour in the picture is a display choice, not how it would look to the eye.',
    facts: [['Constellation','Ophiuchus'],['Spectral class','O type'],['Movement','Runaway star'],['Signature','Infrared bow shock'],['Wind','Outflow from the star'],['Former companion','A proposed explanation']],
    sources: [zetaImage, nasa('Space Telescope observations of a potential association', '/missions/hubble/hubble-sees-bare-neutron-star-streaking-across-space/')],
    image: photo('zeta-ophiuchi','A bright curved bow shock arcs ahead of the star in Spitzer’s infrared image','NASA, JPL-Caltech, Spitzer Space Telescope',zetaImage),
  }),
  entry('star', blue, {
    id: 'fomalhaut', name: 'Fomalhaut', aliases: ['Alpha Piscis Austrini', 'debris belt', 'Fomalhaut b'],
    kind: 'A-type star with debris belts',
    text: 'Fomalhaut has broad belts of dust around it, like giant rings.',
    wow: 'Webb saw three nested belts, reaching out to roughly 150 times the Earth–Sun distance.',
    junior: 'Dust gives off infrared light that Webb can see. Collisions between pieces of rock or ice keep replenishing the dust. Gaps invite planet hunters to look, but an empty lane is not a picture of a planet.',
    teen: 'Webb’s Mid-Infrared Instrument resolved Fomalhaut’s warm inner structure as well as the colder outer belt. One object historically labelled Fomalhaut b faded and is a likely dispersing dust cloud, not a confirmed planet.',
    history: 'Infrared satellite IRAS found dust around Fomalhaut in 1983. Hubble resolved the outer belt in visible light, and Webb mapped the warmer dust in much greater detail.',
    evidence: 'Telescopes directly detect dust emission and scattered light; unseen planets are an interpretation of structure, not a direct observation.',
    facts: [['Constellation','Piscis Austrinus'],['Spectral family','A type'],['Debris belts','Three in Webb’s image'],['Outer reach','About 150 AU'],['Webb instrument','MIRI'],['Fomalhaut b','Not a confirmed planet']],
    sources: [fomalhautImage, nasa('Webb studies Fomalhaut’s belts', '/missions/webb/webb-looks-for-fomalhauts-asteroid-belt-and-finds-much-more/'), nasa('Compare with Vega’s smoother disk', '/missions/hubble/nasas-hubble-webb-probe-surprisingly-smooth-disk-around-vega/')],
    image: photo('fomalhaut','Webb’s infrared observations reveal dust belts surrounding the blocked-out star','NASA, ESA, CSA; processing: András Gáspár and Alyssa Pagan',fomalhautImage),
  }),
  entry('star', gold, {
    id: 'procyon', name: 'Procyon', aliases: ['Alpha Canis Minoris', 'Procyon A', 'Procyon B', 'Little Dog Star'],
    kind: 'F-type star and white dwarf companion',
    text: 'Bright Procyon has a hidden partner: the hot little remnant of a star.',
    wow: 'One orbit around their shared centre takes about 41 Earth years.',
    junior: 'Procyon looks like one bright dot without a powerful telescope. Procyon A supplies nearly all the light we see; B is a faint white dwarf, not a small planet.',
    teen: 'Procyon A is classified F5 IV–V, near the transition between main sequence and subgiant. Hubble astrometry and historical measurements of the ~40.8 year orbit give masses near 1.48 and 0.59 solar masses for A and B.',
    history: 'An unseen companion was inferred from Procyon’s motion. Modern Hubble data resolve the pair and refine its orbit, testing models of both stars.',
    evidence: 'The size and period of the orbit give the system’s total mass. Tracking each star’s motion around the common centre of mass separates their individual masses.',
    facts: [['Constellation','Canis Minor'],['Primary’s classification','F5 IV–V'],['Companion','White dwarf'],['Orbit period','About 40.8 years'],['Mass A','About 1.48 Suns'],['Mass B','About 0.59 Suns']],
    sources: [external('NASA archive: Hubble astrometry of Procyon', 'https://ntrs.nasa.gov/citations/20160002444'), typeSource],
  }),
  entry('star', gold, {
    id: 'epsilon-eridani', name: 'Epsilon Eridani', aliases: ['Ran', 'ε Eridani', 'eps Eri'],
    kind: 'K-type orange dwarf',
    text: 'This nearby orange star has rings of dusty stuff around it.',
    wow: 'Its starlight takes only about ten and a half years to get to us.',
    junior: 'Epsilon Eridani is cooler than our Sun and has debris belts. The star’s motion also gives evidence of a big planet, even without a clear picture of the planet itself.',
    teen: 'Epsilon Eridani is a K2 V star, a nearby example of a core-hydrogen-burning star cooler than the Sun. Infrared measurements constrain dust geometry; radial velocities and astrometry constrain the gravitational effect of its giant planet. These are separate lines of evidence.',
    history: 'Project Ozma listened for radio signals here in 1960. Infrared astronomy later detected excess emission from material orbiting the star, and surveys followed its velocity changes.',
    evidence: 'Dust is measured by its heat radiation, whereas stellar motion constrains the planet. A bright dust feature would not by itself count as imaging that planet.',
    facts: [['Distance','About 10.5 light-years'],['Constellation','Eridanus'],['Classification','K2 V'],['Stellar stage','Main sequence'],['Surroundings','Debris belts'],['Known planet evidence','Motion of the star']],
    sources: [nasa('SOFIA studies Epsilon Eridani’s debris', '/universe/exoplanets/sofia-confirms-nearby-planetary-system-is-similar-to-our-own/'), external('Peer-reviewed velocity, astrometry and imaging constraints', 'https://doi.org/10.3847/1538-3881/ac134a')],
  }),
  entry('star', blue, {
    id: 'wr-124', name: 'WR 124', aliases: ['Wolf-Rayet 124', 'Hen 2-427', 'M1-67', 'Sagitta'],
    kind: 'Wolf–Rayet star with an ejected nebula',
    text: 'This star has blown clouds of hot gas out into space.',
    wow: 'Webb can see warm dust in the star’s enormous cloud.',
    junior: 'WR 124 is a massive star that loses material in a powerful wind. Gas and dust it has shed surround it in a nebula called M1-67. It is an image of a star before an explosion, not an image of a supernova.',
    teen: 'Wolf–Rayet spectra have broad emission lines formed in fast dense winds. In some evolved massive stars these winds strip outer layers, though evolutionary pathways also include binary interaction. Webb’s infrared view distinguishes warm dust from stars and luminous gas; it cannot time the future explosion.',
    history: 'Hubble resolved knots of expelled gas around WR 124. Webb observed it in June 2022 and published near- and mid-infrared views in 2023.',
    evidence: 'Spectral line shapes show fast-moving wind material; infrared morphology shows the nebula. Together they constrain mass loss rather than providing a future supernova date.',
    facts: [['Distance','About 15,000 light-years'],['Constellation','Sagitta'],['Type','Wolf–Rayet'],['Nebula','M1-67'],['Defining clue','Broad emission lines from a strong wind'],['Webb view','Infrared; not visible-light colours']],
    sources: [wrImage, nasa('Webb observes late massive-star evolution', '/missions/webb/nasas-webb-telescope-captures-rarely-seen-prelude-to-supernova/')],
    image: photo('wr-124','Webb MIRI view of clumps of warm dust in the nebula surrounding WR 124','NASA, ESA, CSA, STScI, Webb ERO Production Team',wrImage),
  }),
  entry('star', blue, {
    id: 'crab-pulsar', name: 'Crab Pulsar', aliases: ['PSR B0531+21', 'Crab Nebula', 'Messier 1', 'M1', 'SN 1054'],
    kind: 'Pulsar · compact stellar remnant',
    text: 'An exploded star left a tiny spinning core in the middle of the Crab Nebula.',
    wow: 'It turns about 30 times every second.',
    junior: 'The star remnant sends out beams. As it spins, those beams can sweep past Earth like a lighthouse. The Crab is the pulsar and a cloud around it, not a normal giant star.',
    teen: 'The Crab Pulsar is a rapidly rotating, magnetised neutron star left by a core-collapse supernova. Its loss of rotational energy powers a wind of energetic particles that produces much of the nebula’s glow. Pulses are a geometry and radiation effect, not the star inflating and shrinking.',
    history: 'Chroniclers recorded a new star in 1054. Astronomers discovered the pulsar in the nebula in 1968, connecting the compact remnant and historical explosion.',
    evidence: 'Radio and X-ray pulses independently clock the remnant’s rotation. Repeated Hubble pictures show motion in the luminous nebular wind, not a view of the remnant’s surface.',
    facts: [['Distance','About 6,500 light-years'],['Constellation','Taurus'],['Remnant','Neutron star'],['Rotation','About 30 turns per second'],['Explosion seen on Earth','1054 CE'],['Surroundings','The Crab Nebula']],
    sources: [crabImage, nasa('Hubble science: Pulsars', '/mission/hubble/science/science-behind-the-discoveries/hubble-pulsars/'), nasa('Hubble revisits the expanding Crab Nebula', '/missions/hubble/nasas-hubble-revisits-crab-nebula-to-track-25-years-of-expansion/')],
    image: photo('crab-pulsar','Combined infrared, visible-light and X-ray observations of the nebula around the Crab Pulsar','NASA, ESA, CXC, SSC',crabImage),
  }),
  entry('galaxy', galaxySwatch, {
    id: 'pinwheel-galaxy', name: 'Pinwheel Galaxy', aliases: ['M101', 'Messier 101', 'NGC 5457'],
    kind: 'Face-on spiral galaxy',
    text: 'The Pinwheel faces us, so we can see its winding arms.',
    wow: 'Faraway galaxies peek through gaps in the thin spiral disk.',
    junior: 'The young blue stars and bright clouds in its arms are clues to where new stars form. It is a different galaxy from the Whirlpool and from the Southern Pinwheel.',
    teen: 'Messier 101 is an asymmetric, nearly face-on spiral around 25 million light-years away. Hubble’s mosaic separates associations of young stars from glowing gas and dust. The opening angle and knots are easier to study here than in an edge-on disk.',
    history: 'Pierre Méchain found it in 1781. Hubble assembled a line of sight across its disk from many separate telescope pointings.',
    evidence: 'Visible-light exposures record star clusters and dust lanes. Between the bright knots, some more distant galaxies are visible through the disk. Infrared observations show different material in the same galaxy.',
    facts: [['Catalogue','Messier 101 · NGC 5457'],['Distance','About 25 million light-years'],['Constellation','Ursa Major'],['Structure','Spiral disk'],['Viewing angle','Nearly face-on'],['Distinct from','M51 and M83']],
    sources: [messier(101), m101Image],
    image: photo('pinwheel-galaxy','Nearly face-on spiral with blue star-forming arms against a background dotted with galaxies','NASA, ESA, K. Kuntz, F. Bresolin, J. Trauger, J. Mould, Y.-H. Chu, and STScI',m101Image),
  }),
  entry('galaxy', galaxySwatch, {
    id: 'black-eye-galaxy', name: 'Black Eye Galaxy', aliases: ['M64', 'Messier 64', 'NGC 4826', 'Evil Eye Galaxy'],
    kind: 'Spiral galaxy with a prominent dust lane',
    text: 'A dark curve of dust near the middle makes this galaxy look like an eye.',
    wow: 'Some of the gas on the outside goes around in the opposite direction to gas on the inside.',
    junior: 'The dark patch is material in front of bright stars. It blocks some of their light. Outside the dusty centre, astronomers found gas moving the other way.',
    teen: 'Messier 64 contains counterrotating inner and outer gas components. Gas near their interface is associated with regions of active star formation. Accretion or interaction is a proposed origin; the dark dust lane itself does not prove which past event happened.',
    history: 'Edward Pigott and Johann Elert Bode independently observed the galaxy in 1779. Hubble and Webb later photographed the dust and central star formation at different wavelengths.',
    evidence: 'Doppler shifts measure opposite directions of gas motion. A still photograph reveals the dark lane but not the direction in which gas moves.',
    facts: [['Catalogue','Messier 64 · NGC 4826'],['Constellation','Coma Berenices'],['Signature','Dark band of dust'],['Motion','Counterrotating gas'],['Galaxy family','Spiral'],['Origin of gas pattern','Not settled']],
    sources: [messier(64), m64Image],
    image: photo('black-eye-galaxy','Spiral galaxy with a dark dust band crossing the brighter central region','NASA and The Hubble Heritage Team (AURA/STScI); S. Smartt (Institute of Astronomy) and D. Richstone (U. Michigan)',m64Image),
  }),
  entry('galaxy', galaxySwatch, {
    id: 'southern-pinwheel', name: 'Southern Pinwheel Galaxy', aliases: ['M83', 'Messier 83', 'NGC 5236'],
    kind: 'Barred spiral galaxy',
    text: 'Two curling arms wrap around a bright bar across the middle.',
    wow: 'Astronomers have spotted several stars exploding in this one galaxy.',
    junior: 'This spiral in Hydra is bright enough for some small telescopes on dark nights. Pink knots in detailed pictures point to gas heated by young stars. Darker lanes are dust that blocks visible light.',
    teen: 'Messier 83 is a nearby barred spiral. Hubble resolves clusters of different ages and remnants of exploded stars, making the galaxy a laboratory for studying star formation and how earlier generations influence gas around them.',
    history: 'Nicolas-Louis de Lacaille recorded it in the eighteenth century. It was among the first galaxies beyond the Local Group to be catalogued.',
    evidence: 'Images in different filters help separate reddish ionised gas from starlight and dust. A star-cluster age is an estimate from photometry, not a directly witnessed birth.',
    facts: [['Catalogue','Messier 83 · NGC 5236'],['Distance','About 15 million light-years'],['Constellation','Hydra'],['Structure','Barred spiral'],['Signature','Young clusters and supernova remnants'],['Distinct from','M101, the northern Pinwheel']],
    sources: [messier(83), m83Image],
    image: photo('southern-pinwheel','The luminous bar and spiral arms of Messier 83 with numerous pink knots','NASA, ESA, Hubble Heritage Team (STScI/AURA)',m83Image),
  }),
  entry('galaxy', gold, {
    id: 'sculptor-galaxy', name: 'Sculptor Galaxy', aliases: ['NGC 253', 'Caldwell 65', 'Silver Coin Galaxy'],
    kind: 'Dusty starburst spiral galaxy',
    text: 'Dust covers much of this galaxy, but behind it new stars are forming quickly.',
    wow: 'Looking in infrared light helps telescopes see some of the busy places hidden by dust.',
    junior: 'We see the Sculptor Galaxy from an angle, looking through much of its dusty disk. Its crowded central region produces many massive young stars.',
    teen: 'NGC 253 is the dominant galaxy in the Sculptor Group. Its nuclear starburst is obscured at visible wavelengths; longer wavelengths help trace the embedded clusters and surrounding gas. Being a “starburst” describes its high current star formation, not a separate shape.',
    history: 'Caroline Herschel discovered it in 1783. Hubble observations compared visible and infrared views to see through different amounts of dust.',
    evidence: 'An infrared view can be brighter through a dust lane because the dust attenuates wavelengths differently. Apparent brightness is not simply the number of stars.',
    facts: [['Catalogue','NGC 253 · Caldwell 65'],['Distance','About 13 million light-years'],['Constellation','Sculptor'],['Structure','Tilted spiral'],['Activity','Nuclear starburst'],['Useful light','Near infrared and other longer wavelengths']],
    sources: [nasa('Hubble’s Caldwell 65 catalogue', '/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-65/'), ngc253Image],
    image: photo('sculptor-galaxy','Hubble view of the dusty inner disk of the Sculptor Galaxy','The Hubble Heritage Team (AURA/STScI/NASA)',ngc253Image),
  }),
  entry('galaxy', gold, {
    id: 'needle-galaxy', name: 'Needle Galaxy', aliases: ['NGC 4565', 'Caldwell 38'],
    kind: 'Nearly edge-on spiral galaxy',
    text: 'From Earth this whole galaxy looks as thin as a needle.',
    wow: 'Turn a spiral galaxy sideways and its broad disk can look like a narrow line.',
    junior: 'A long dark stripe divides the bright strip. It is a lane of dust in the galaxy’s disk, seen against the starlight behind it.',
    teen: 'NGC 4565 is viewed nearly edge-on, letting astronomers study how stars and dust are distributed above and below a galaxy’s thin disk. This makes it a useful comparison with the Milky Way, whose disk is difficult for us to see globally from within.',
    history: 'William Herschel discovered the Needle Galaxy in 1785. Hubble images focus on selected regions, while wider photographs show its long edge.',
    evidence: 'A long profile and thin dust lane indicate viewing angle. They do not mean the underlying galaxy is physically shaped like a rod.',
    facts: [['Catalogue','NGC 4565 · Caldwell 38'],['Distance','Roughly 40 million light-years'],['Constellation','Coma Berenices'],['Viewing angle','Nearly edge-on'],['Dark stripe','Dust in the disk'],['Central feature','Luminous bulge']],
    sources: [ngc4565Image, nasa('Hubble’s Caldwell 38 catalogue', '/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-38/')],
    image: photo('needle-galaxy','A detailed Hubble view of part of the edge-on galaxy’s disk','ESA/Hubble & NASA, CC BY 4.0; resized',ngc4565Image),
  }),
  entry('galaxy', galaxySwatch, {
    id: 'fried-egg-galaxy', name: 'Fried Egg Galaxy', aliases: ['NGC 7742', 'Seyfert galaxy'],
    kind: 'Spiral with a nuclear star-forming ring',
    text: 'A bright middle and a ring of young stars make this galaxy look like a fried egg.',
    wow: 'It has a star-making ring but no obvious central bar.',
    junior: 'The ring is much closer to the centre than the big outer rim seen in some other ring galaxies. Look for the faint spiral features outside that bright inner circle.',
    teen: 'NGC 7742 is a face-on spiral with an active nucleus with a nuclear star-forming ring and no prominent bar. A bar can help funnel gas to rings in other galaxies, so this is a good example of why a similar-looking feature need not have the same history.',
    history: 'The Hubble Heritage Project released its striking face-on view in 1998.',
    evidence: 'The compact star-forming circle and weak outer arms are visible in Hubble data. The photograph alone does not determine how gas got into the ring.',
    facts: [['Catalogue','NGC 7742'],['Distance','About 72 million light-years'],['Constellation','Pegasus'],['Orientation','Nearly face-on'],['Central activity','Active galactic nucleus'],['Signature','Inner ring of star formation']],
    sources: [ngc7742Image, nasa('Hubble Heritage view of NGC 7742', '/image-article/apod-1998-october-23-seyfert-galaxy-ngc-7742/')],
    image: photo('fried-egg-galaxy','A yellow-looking centre enclosed by a bluish star-forming ring','Hubble Heritage Team (AURA/STScI/NASA/ESA), CC BY 4.0; resized',ngc7742Image),
  }),
  entry('galaxy', galaxySwatch, {
    id: 'hoags-object', name: 'Hoag’s Object', aliases: ['Hoags Object', 'PGC 54559', 'ring galaxy'],
    kind: 'Detached-ring galaxy',
    text: 'A circle of young stars surrounds this galaxy’s glowing centre.',
    wow: 'Look through the gap, and another much farther-away ring-like object appears in the same picture.',
    junior: 'The centre mainly contains older yellowish stars. Younger blue stars light up the ring, with a wide-looking dark gap in between. The little ring in that gap is on the same line of sight, not a nest of stars inside the larger ring.',
    teen: 'Unlike a typical spiral, Hoag’s Object shows a detached-looking outer ring and almost spherical central body. The face-on morphology is well measured, but how that ring formed is unresolved. The different stellar populations are inferred from their light, including colour and spectra.',
    history: 'Arthur Hoag identified the object in 1950. Hubble later resolved details of the nearly round ring and the distant object visible through the gap.',
    evidence: 'The curious alignment in Hubble’s two-dimensional image does not put the smaller object inside Hoag’s Object in space.',
    facts: [['Structure','Outer ring, central core and apparent gap'],['Extent','More than 100,000 light-years across'],['Constellation','Serpens'],['Central light','Mostly older stars'],['Ring light','Many young stars'],['Origin','Still uncertain']],
    sources: [hoagImage, nasa('Hubble describes the unusual ring', '/missions/hubble/a-wheel-within-a-wheel/'), external('NASA Scientific Visualization Studio: Explore the data as sound', 'https://svs.gsfc.nasa.gov/14155/')],
    image: photo('hoags-object','A nearly circular young blue stellar ring surrounds a bright yellow core separated by a dark gap','NASA and the Hubble Heritage Team (STScI/AURA); R. Lucas (STScI/AURA)',hoagImage),
  }),
];

// Examples always resolve through the atlas catalog; a class and a life stage
// are deliberately not presented as interchangeable labels.
const starType = (id, name, summary, detail, examples, source = typeSource, category = 'Life stages and remnants') =>
  ({ id, name, summary, detail, examples, source, category });

export const starTypes = [
  starType('reading-a-spectrum','How to read a star’s name tag','Temperature and luminosity are two different measurements.','O, B, A, F, G, K and M are broad spectral classes, arranged hot to cool. A number refines the type (usually 0 to 9); a Roman numeral gives luminosity class, from I for supergiants to V for the main sequence. For example, G2 V is the Sun: G2 describes its spectrum, while V marks the main sequence. Deneb’s A spectrum does not make it a dwarf.', ['sun','altair','deneb'], spectraSource, 'Start here'),
  starType('o','O · hottest blue stars','Hot, massive and rare.','Helium spectral lines help distinguish them. The most massive stars use their fuel quickly even though they have more fuel to start with. Many live only a few million years.', ['zeta-ophiuchi'], spectraSource, 'Spectral classes · hotter to cooler'),
  starType('b','B · hot blue-white stars','Hotter than the Sun, with distinctive helium and hydrogen lines.','B is a temperature-and-spectrum category, not a single size. A B-type star can be on the main sequence or an evolved supergiant. Rigel and Spica A are familiar examples.', ['rigel'], spectraSource, 'Spectral classes · hotter to cooler'),
  starType('a','A · white stars','Hydrogen absorption lines stand out.','The Balmer absorption lines are strongest around the A classes because surface conditions favour the relevant excited state of hydrogen. A strong line does not mean the star contains more hydrogen than the Sun.', ['altair','vega','fomalhaut','sirius','deneb'], spectraSource, 'Spectral classes · hotter to cooler'),
  starType('f','F · warm yellow-white stars','Between A and G in temperature.','Some ionised metal lines become more prominent as the Balmer lines weaken. Procyon A sits near the main-sequence-to-subgiant boundary, so it is not a perfect example of luminosity class V.', ['procyon'], spectraSource, 'Spectral classes · hotter to cooler'),
  starType('g','G · Sun-like spectra','The Sun is a G2 V star.','Main-sequence G stars fuse hydrogen into helium in their cores. They look white in broad daylight from space; the familiar “yellow dwarf” label is a rough spectral shorthand.', ['sun'], spectraSource, 'Spectral classes · hotter to cooler'),
  starType('k','K · orange stars','Cooler photospheres than G stars.','Epsilon Eridani is a K dwarf still fusing hydrogen in its core. Arcturus is an orange giant of a similar temperature family, illustrating that K does not by itself tell you the size.', ['epsilon-eridani','arcturus'], spectraSource, 'Spectral classes · hotter to cooler'),
  starType('m','M · cool red stars','Red dwarfs are the most common stars in the Milky Way.','M spectra show molecules such as titanium oxide. Most M stars are small main-sequence stars; a red supergiant such as Betelgeuse is also cool at its surface but far larger and intrinsically brighter.', ['proxima-centauri','betelgeuse'], spectraSource, 'Spectral classes · hotter to cooler'),
  starType('protostar','Protostar · before stable core fusion','A young object still gathering material.','A dense part of a cloud collapses. Accretion and gravitational contraction release energy before the steady hydrogen fusion typical of the main sequence. A nearby example nursery is Orion; the whole nebula is not one protostar.', ['orion-nebula']),
  starType('main-sequence','Main sequence · steady core hydrogen fusion','This is where stars spend most of their active lives.','Mass strongly influences luminosity and lifetime. A heavier main-sequence star usually burns up its fuel much faster. Red dwarfs are predicted to last enormously long; the universe is too young for us to have watched them finish that evolution.', ['sun','altair','proxima-centauri']),
  starType('giants','Giants and supergiants · swollen stars','A cool-looking star can be extremely luminous when it is large.','When core fuel changes, the outer layers of some stars expand. Red giants from lower-mass stars and red supergiants from massive stars have different interiors and likely endings. The Sun is expected to become a red giant, not a supergiant.', ['betelgeuse','deneb','arcturus']),
  starType('variables','Variable stars · changing light','A label for behaviour, not a single temperature or life stage.','Some stars actually pulsate, including Cepheids. Others look dimmer when a companion passes in front. Cepheid periods can help estimate distances, but a light curve needs follow-up before you can assume the cause of the variation.', ['polaris'], typeSource, 'Other ways to classify stars'),
  starType('wolf-rayet','Wolf–Rayet · extreme winds','Broad emission lines reveal a fast stream of expelled gas.','Many classical Wolf–Rayet stars are evolved massive stars losing outer layers through fierce winds; binary stripping and other pathways can be important. The label identifies a spectral appearance, not a reliable countdown to an explosion.', ['wr-124'], wrImage, 'Other ways to classify stars'),
  starType('white-dwarf','White dwarf · an exposed core','A compact remnant left by many lower-mass stars.','Its gravity is balanced largely by electron degeneracy pressure. It radiates residual heat rather than sustaining hydrogen fusion in its core. It is a different object from a red dwarf, which still fuses hydrogen.', ['sirius-b','procyon']),
  starType('neutron-star','Neutron star · collapsed stellar core','One possible remnant after a massive star’s core collapses.','Some neutron stars are seen as pulsars when a radiation beam sweeps across Earth. The beam geometry matters: a neutron star can exist without an observable pulse from our viewpoint.', ['crab-pulsar']),
  starType('brown-dwarf','Brown dwarf · between planet and star','Not massive enough for sustained ordinary hydrogen fusion.','Some brown dwarfs briefly fuse deuterium; the heaviest can also fuse lithium. These processes do not make them main-sequence stars. L, T and Y spectral classes are used for many cooler objects; spectral class alone is not an exact measurement of mass.', [], typeSource, 'Substellar objects'),
  starType('black-hole','Black hole · another possible remnant','A massive star’s collapse may leave a stellar-mass black hole.','Inside the event horizon, outgoing light cannot escape. A bright disk seen around some black holes is outside the horizon. Cygnus X-1 is a stellar-mass example; it is not the same formation category as the Milky Way’s much larger central black hole.', ['cygnus-x-1'], nasa('Black holes and their origins', '/universe/black-holes/')),
];

export const explorerEvidence = Object.freeze(Object.fromEntries(
  explorerEntries.map((item) => [item.id, { fact: item.little.wow, evidence: item.evidence }]),
));
