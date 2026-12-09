export type MilestoneCategory =
  | 'cosmic'
  | 'biological'
  | 'human'
  | 'technological'
  | 'ai';

export type MilestoneTier = 1 | 2 | 3 | 4;

export interface Milestone {
  id: string;
  title: string;
  shortTitle?: string;
  /** Years before late 2026 (0 = Dec 2026, 13.8e9 = Big Bang) */
  yearsAgo: number;
  dateLabel: string;
  category: MilestoneCategory;
  tier: MilestoneTier;
  summary: string;
  paradigmShift: string;
}

export interface CategoryMeta {
  id: MilestoneCategory;
  label: string;
  color: string;
  glow: string;
  bgSubtle: string;
  borderSubtle: string;
  textClass: string;
}

export const CATEGORY_META: Record<MilestoneCategory, CategoryMeta> = {
  cosmic: {
    id: 'cosmic',
    label: 'Cosmic',
    color: '#9aa8c2', // cool starlight slate
    glow: 'rgba(154, 168, 194, 0.48)',
    bgSubtle: 'rgba(154, 168, 194, 0.12)',
    borderSubtle: 'rgba(154, 168, 194, 0.34)',
    textClass: 'text-[#b8c4d9]',
  },
  biological: {
    id: 'biological',
    label: 'Biological',
    color: '#7fb398', // mineral sage
    glow: 'rgba(127, 179, 152, 0.45)',
    bgSubtle: 'rgba(127, 179, 152, 0.12)',
    borderSubtle: 'rgba(127, 179, 152, 0.34)',
    textClass: 'text-[#9ac7af]',
  },
  human: {
    id: 'human',
    label: 'Human',
    color: '#d8b888', // warm bone ochre
    glow: 'rgba(216, 184, 136, 0.45)',
    bgSubtle: 'rgba(216, 184, 136, 0.12)',
    borderSubtle: 'rgba(216, 184, 136, 0.34)',
    textClass: 'text-[#e3c89e]',
  },
  technological: {
    id: 'technological',
    label: 'Technological',
    color: '#c98e82', // muted rose copper
    glow: 'rgba(201, 142, 130, 0.48)',
    bgSubtle: 'rgba(201, 142, 130, 0.12)',
    borderSubtle: 'rgba(201, 142, 130, 0.36)',
    textClass: 'text-[#d9a69c]',
  },
  ai: {
    id: 'ai',
    label: 'AI Era',
    color: '#ff5a26', // incandescent signal vermilion
    glow: 'rgba(255, 90, 38, 0.72)',
    bgSubtle: 'rgba(255, 90, 38, 0.14)',
    borderSubtle: 'rgba(255, 90, 38, 0.5)',
    textClass: 'text-[#ff7b52]',
  },
};

/** Reference anchor: December 2026 */
export const PRESENT_YEAR = 2026.95;

const yaFromYear = (year: number): number =>
  Math.max(0, Number((PRESENT_YEAR - year).toFixed(4)));

export const MILESTONES: Milestone[] = [
  // =========================================================================
  // COSMIC ERA (13.8B – 4.5B YA)
  // =========================================================================
  {
    id: 'big-bang',
    title: 'The Big Bang',
    yearsAgo: 13.8e9,
    dateLabel: '13.8 BYA',
    category: 'cosmic',
    tier: 1,
    summary: 'Spacetime, energy, and the fundamental laws of physics emerge.',
    paradigmShift:
      'From an unimaginably hot, dense singularity, the universe inflates exponentially in fractions of a second, setting the physical constants that make matter, stars, and eventually intelligence possible.',
  },
  {
    id: 'recombination',
    title: 'First Atoms & Cosmic Microwave Background',
    shortTitle: 'First Atoms (CMB)',
    yearsAgo: 13.79962e9,
    dateLabel: '13.8 BYA (+380K yrs)',
    category: 'cosmic',
    tier: 3,
    summary: 'Electrons bind to nuclei, turning the opaque plasma universe transparent.',
    paradigmShift:
      'Neutral hydrogen and helium form for the first time, releasing the relic light we still detect today as the Cosmic Microwave Background.',
  },
  {
    id: 'first-stars',
    title: 'First Stars & Galaxies Ignite',
    shortTitle: 'First Stars',
    yearsAgo: 13.6e9,
    dateLabel: '13.6 BYA',
    category: 'cosmic',
    tier: 2,
    summary: 'Gravity collapses hydrogen clouds into massive Population III stars.',
    paradigmShift:
      'Nuclear fusion inside stars begins forging heavier elements—carbon, oxygen, iron—transforming a sterile hydrogen cosmos into a chemical laboratory.',
  },
  {
    id: 'milky-way',
    title: 'Milky Way Galaxy Forms',
    shortTitle: 'Milky Way',
    yearsAgo: 13.2e9,
    dateLabel: '13.2 BYA',
    category: 'cosmic',
    tier: 2,
    summary: 'Protogalaxies merge to assemble our spiral home galaxy.',
    paradigmShift:
      'Over billions of years, generations of supernovae seed the Milky Way with heavy elements necessary for rocky planets and organic chemistry.',
  },
  {
    id: 'solar-system',
    title: 'Sun & Solar System Ignite',
    shortTitle: 'Solar System',
    yearsAgo: 4.6e9,
    dateLabel: '4.6 BYA',
    category: 'cosmic',
    tier: 2,
    summary: 'A molecular cloud collapses to form the Sun and protoplanetary disk.',
    paradigmShift:
      'More than nine billion years after the Big Bang, a stable yellow dwarf star ignites with a long, steady energy output capable of sustaining planetary evolution.',
  },
  {
    id: 'earth-forms',
    title: 'Earth Forms',
    yearsAgo: 4.54e9,
    dateLabel: '4.54 BYA',
    category: 'cosmic',
    tier: 1,
    summary: 'Accretion of rocky debris forms Earth, soon followed by the Moon-forming impact.',
    paradigmShift:
      'A molten planet cools within the Sun’s habitable zone, developing a protective magnetic field, liquid water oceans, and tidal cycles stabilized by the Moon.',
  },

  // =========================================================================
  // LIFE ON EARTH (4.0B – 66M YA)
  // =========================================================================
  {
    id: 'first-life',
    title: 'First Life (Prokaryotes)',
    shortTitle: 'First Life',
    yearsAgo: 3.8e9,
    dateLabel: '3.8 BYA',
    category: 'biological',
    tier: 1,
    summary: 'Self-replicating single-celled microbes emerge in primordial oceans.',
    paradigmShift:
      'Matter crosses the threshold from passive chemistry to active information processing: genetic code now stores instructions, mutates, and evolves via natural selection.',
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis Evolves',
    shortTitle: 'Photosynthesis',
    yearsAgo: 3.4e9,
    dateLabel: '3.4 BYA',
    category: 'biological',
    tier: 2,
    summary: 'Microbes learn to harvest sunlight directly into chemical energy.',
    paradigmShift:
      'Life unlocks an orders-of-magnitude larger energy budget from the Sun, freeing the biosphere from relying solely on geothermal vents.',
  },
  {
    id: 'great-oxidation',
    title: 'Great Oxidation Event',
    shortTitle: 'Great Oxidation',
    yearsAgo: 2.4e9,
    dateLabel: '2.4 BYA',
    category: 'biological',
    tier: 2,
    summary: 'Cyanobacteria flood Earth’s atmosphere with free oxygen.',
    paradigmShift:
      'Though catastrophic for anaerobic microbes, an oxygen-rich atmosphere creates the ozone layer and enables high-energy aerobic respiration—essential for complex life.',
  },
  {
    id: 'eukaryotes',
    title: 'Complex Cells (Eukaryotes)',
    shortTitle: 'Eukaryotes',
    yearsAgo: 2.0e9,
    dateLabel: '2.0 BYA',
    category: 'biological',
    tier: 2,
    summary: 'Symbiosis merges microbes into cells with nuclei and mitochondria.',
    paradigmShift:
      'By internalizing energy-producing mitochondria, eukaryotic cells gain the metabolic power required to support vastly larger genomes and cellular specialization.',
  },
  {
    id: 'multicellular-life',
    title: 'Multicellular Life',
    yearsAgo: 1.0e9,
    dateLabel: '1.0 BYA',
    category: 'biological',
    tier: 2,
    summary: 'Cells cooperate as unified organisms with specialized tissues.',
    paradigmShift:
      'Biological evolution discovers modularity and division of labor, opening an enormous design space of macroscopic body plans.',
  },
  {
    id: 'cambrian-explosion',
    title: 'Cambrian Explosion',
    yearsAgo: 538e6,
    dateLabel: '538 MYA',
    category: 'biological',
    tier: 2,
    summary: 'Rapid diversification of nearly all major animal phyla, eyes, and nervous systems.',
    paradigmShift:
      'In a geological blink of ~20 million years, predator–prey arms races accelerate the evolution of vision, mobility, and centralized brains.',
  },
  {
    id: 'land-plants',
    title: 'Plants Colonize Land',
    shortTitle: 'Land Plants',
    yearsAgo: 470e6,
    dateLabel: '470 MYA',
    category: 'biological',
    tier: 3,
    summary: 'Early plants move onto continents, creating soils and terrestrial ecosystems.',
    paradigmShift:
      'Greening the continents transforms Earth’s climate and lays the ecological foundation for insects, amphibians, and land vertebrates.',
  },
  {
    id: 'tetrapods',
    title: 'Vertebrates Walk on Land',
    shortTitle: 'First Tetrapods',
    yearsAgo: 375e6,
    dateLabel: '375 MYA',
    category: 'biological',
    tier: 3,
    summary: 'Lobe-finned fish evolve limbs and lungs to explore terrestrial habitats.',
    paradigmShift:
      'Air-breathing tetrapods open an entirely new adaptive landscape, eventually giving rise to reptiles, birds, and mammals.',
  },
  {
    id: 'dinosaurs',
    title: 'Age of Dinosaurs Begins',
    shortTitle: 'Dinosaurs',
    yearsAgo: 233e6,
    dateLabel: '233 MYA',
    category: 'biological',
    tier: 1,
    summary: 'Dinosaurs rise to dominate terrestrial ecosystems for 165 million years.',
    paradigmShift:
      'Warm-blooded, active archosaurs become Earth’s apex fauna while early nocturnal mammals quietly refine neocortex brain structures in their shadow.',
  },
  {
    id: 'first-mammals',
    title: 'First True Mammals',
    shortTitle: 'First Mammals',
    yearsAgo: 205e6,
    dateLabel: '205 MYA',
    category: 'biological',
    tier: 3,
    summary: 'Small, warm-blooded mammals with fur and nursing behavior appear.',
    paradigmShift:
      'Mammals introduce extended parental care and social learning—the evolutionary roots of cultural transmission.',
  },
  {
    id: 'flowering-plants',
    title: 'Flowering Plants & Pollinators',
    shortTitle: 'Flowering Plants',
    yearsAgo: 130e6,
    dateLabel: '130 MYA',
    category: 'biological',
    tier: 3,
    summary: 'Angiosperms coevolve with insects, supercharging terrestrial biodiversity.',
    paradigmShift:
      'Nutrient-dense fruits, seeds, and forests create high-energy niches that later enable primates with metabolically expensive brains.',
  },
  {
    id: 'dinosaur-extinction',
    title: 'Extinction of the Dinosaurs',
    shortTitle: 'K–Pg Extinction',
    yearsAgo: 66e6,
    dateLabel: '66 MYA',
    category: 'biological',
    tier: 2,
    summary: 'The Chicxulub asteroid impact ends the non-avian dinosaurs.',
    paradigmShift:
      'A sudden planetary catastrophe clears terrestrial ecological niches, triggering an explosive radiation of mammals and early primates.',
  },
  {
    id: 'hominid-split',
    title: 'Human–Chimpanzee Ancestor Splits',
    shortTitle: 'Hominin Split',
    yearsAgo: 6.5e6,
    dateLabel: '6.5 MYA',
    category: 'biological',
    tier: 3,
    summary: 'Bipedal hominins diverge from the lineage leading to modern chimpanzees.',
    paradigmShift:
      'Walking upright frees the hands for toolmaking and carrying, initiating a feedback loop between manual dexterity and brain expansion.',
  },
  {
    id: 'ice-age',
    title: 'Quaternary Ice Age Begins',
    shortTitle: 'Ice Age',
    yearsAgo: 2.58e6,
    dateLabel: '2.58 MYA',
    category: 'cosmic',
    tier: 1,
    summary: 'Cyclical glaciations reshape continents and drive hominin adaptability.',
    paradigmShift:
      'Rapid climate swings reward behavioral flexibility, cooperation, and tool use—coinciding with the emergence of the genus Homo.',
  },
  {
    id: 'stone-tools',
    title: 'Early Stone Tools (Homo habilis)',
    shortTitle: 'Stone Tools',
    yearsAgo: 2.6e6,
    dateLabel: '2.6 MYA',
    category: 'human',
    tier: 3,
    summary: 'Deliberately flaked Oldowan stone choppers appear in East Africa.',
    paradigmShift:
      'For the first time, an organism systematically manufactures external tools to amplify its physical capabilities.',
  },
  {
    id: 'control-of-fire',
    title: 'Control of Fire',
    yearsAgo: 1.0e6,
    dateLabel: '1.0 MYA',
    category: 'human',
    tier: 2,
    summary: 'Homo erectus harnesses fire for warmth, protection, and cooking.',
    paradigmShift:
      'Cooking predigests food and unlocks vast caloric density, fueling the dramatic expansion of the human brain while anchoring nighttime social storytelling.',
  },

  // =========================================================================
  // HUMAN ERA (300K YA – 1800)
  // =========================================================================
  {
    id: 'homo-sapiens',
    title: 'First Homo sapiens',
    shortTitle: 'Homo sapiens',
    yearsAgo: 300_000,
    dateLabel: '300,000 YA',
    category: 'human',
    tier: 1,
    summary: 'Anatomically modern humans emerge in Africa with complex symbolic cognition.',
    paradigmShift:
      'With fully developed language capacity and abstract reasoning, evolution shifts from slow genetic mutation to rapid cultural accumulation.',
  },
  {
    id: 'behavioral-modernity',
    title: 'Symbolic Art & Complex Language',
    shortTitle: 'Symbolic Culture',
    yearsAgo: 70_000,
    dateLabel: '70,000 YA',
    category: 'human',
    tier: 3,
    summary: 'Abstract engravings, personal ornaments, and global human migration accelerate.',
    paradigmShift:
      'Shared fictions, myths, and nuanced language allow humans to cooperate flexibly in large bands and spread across every continent.',
  },
  {
    id: 'cave-art',
    title: 'Chauvet & Lascaux Cave Art',
    shortTitle: 'Cave Art',
    yearsAgo: 36_000,
    dateLabel: '36,000 YA',
    category: 'human',
    tier: 3,
    summary: 'Paleolithic artists paint vivid, multi-perspective scenes on cavern walls.',
    paradigmShift:
      'External visual representation lets ideas outlive their creators, creating humanity’s earliest durable media.',
  },
  {
    id: 'agriculture',
    title: 'Agricultural Revolution',
    shortTitle: 'Agriculture',
    yearsAgo: 11_700,
    dateLabel: '~9700 BCE',
    category: 'human',
    tier: 2,
    summary: 'Domestication of crops and livestock enables permanent settlements.',
    paradigmShift:
      'Food surpluses multiply human population density by orders of magnitude, giving rise to cities, specialized labor, and organized civilizations.',
  },
  {
    id: 'wheel-metallurgy',
    title: 'The Wheel & Bronze Metallurgy',
    shortTitle: 'Wheel & Bronze',
    yearsAgo: 5_500,
    dateLabel: '~3500 BCE',
    category: 'human',
    tier: 3,
    summary: 'Rotary mechanics and alloyed metals transform transport and craftsmanship.',
    paradigmShift:
      'Engineered materials and mechanical advantage expand trade networks across entire regions.',
  },
  {
    id: 'writing',
    title: 'Invention of Writing',
    shortTitle: 'Writing',
    yearsAgo: 5_200,
    dateLabel: '~3200 BCE',
    category: 'human',
    tier: 2,
    summary: 'Sumerian cuneiform and Egyptian hieroglyphs encode speech into durable records.',
    paradigmShift:
      'Human knowledge breaks free from biological memory: mathematics, law, science, and history can now compound accurately across centuries.',
  },
  {
    id: 'classical-math-philosophy',
    title: 'Axiomatic Mathematics & Philosophy',
    shortTitle: 'Formal Logic & Math',
    yearsAgo: 2_400,
    dateLabel: '~400 BCE',
    category: 'human',
    tier: 3,
    summary: 'Formal logic, geometry, and systematic natural philosophy flourish across Eurasia.',
    paradigmShift:
      'Thinkers establish deductive proof and structured inquiry as universal tools for discovering truth beyond myth.',
  },
  {
    id: 'papermaking',
    title: 'Invention of Paper',
    yearsAgo: yaFromYear(105),
    dateLabel: '105 CE',
    category: 'human',
    tier: 3,
    summary: 'Cai Lun refines pulp papermaking in Han Dynasty China.',
    paradigmShift:
      'Cheap, lightweight recording media slashes the cost of preserving and transmitting knowledge across empires.',
  },
  {
    id: 'algebra-optics',
    title: 'Algebra & the Experimental Method',
    shortTitle: 'Algebra & Optics',
    yearsAgo: yaFromYear(1021),
    dateLabel: '~820–1021 CE',
    category: 'human',
    tier: 3,
    summary: 'Al-Khwarizmi formalizes algorithms and algebra; Ibn al-Haytham pioneers controlled experiments.',
    paradigmShift:
      'Systematic algorithmic calculation (the root of the word "algorithm") and empirical verification form the twin pillars of modern science and computing.',
  },
  {
    id: 'printing-press',
    title: 'Gutenberg Printing Press',
    shortTitle: 'Printing Press',
    yearsAgo: yaFromYear(1440),
    dateLabel: '1440',
    category: 'technological',
    tier: 2,
    summary: 'Movable metal type enables mass reproduction of books across Europe.',
    paradigmShift:
      'The cost of copying ideas plummets by over 99%, igniting the Renaissance, the Scientific Revolution, and mass literacy.',
  },
  {
    id: 'scientific-revolution',
    title: 'Newton’s Principia & Calculus',
    shortTitle: 'Newtonian Physics',
    yearsAgo: yaFromYear(1687),
    dateLabel: '1687',
    category: 'technological',
    tier: 3,
    summary: 'Universal laws of motion and gravity unify celestial and terrestrial physics.',
    paradigmShift:
      'Nature is shown to follow precise, predictive mathematical laws—turning engineering from trial-and-error craft into quantitative science.',
  },

  // =========================================================================
  // INDUSTRIAL & TECH ERA (1769 – 2011)
  // =========================================================================
  {
    id: 'steam-engine',
    title: 'Industrial Revolution & Steam Engine',
    shortTitle: 'Steam Engine',
    yearsAgo: yaFromYear(1776),
    dateLabel: '1776',
    category: 'technological',
    tier: 3,
    summary: 'James Watt’s efficient steam engine converts fossil fuel into continuous mechanical work.',
    paradigmShift:
      'Humanity decouples economic output from muscle power, launching the exponential hockey-stick of global GDP, manufacturing, and energy use.',
  },
  {
    id: 'vaccines',
    title: 'First Vaccine (Smallpox)',
    shortTitle: 'Vaccines',
    yearsAgo: yaFromYear(1796),
    dateLabel: '1796',
    category: 'technological',
    tier: 3,
    summary: 'Edward Jenner demonstrates immunization against smallpox.',
    paradigmShift:
      'Preventive medicine begins reprogramming human immunity, eventually doubling global life expectancy and eradicating lethal plagues.',
  },
  {
    id: 'telegraph',
    title: 'Electric Telegraph',
    shortTitle: 'Telegraph',
    yearsAgo: yaFromYear(1844),
    dateLabel: '1844',
    category: 'technological',
    tier: 3,
    summary: 'Messages travel instantaneously across wires at electrical speeds.',
    paradigmShift:
      'For the first time in history, information moves faster than any physical messenger, collapsing geographic distance.',
  },
  {
    id: 'evolution-theory',
    title: 'On the Origin of Species',
    shortTitle: 'Evolution Theory',
    yearsAgo: yaFromYear(1859),
    dateLabel: '1859',
    category: 'biological',
    tier: 3,
    summary: 'Charles Darwin publishes the unifying mechanism of evolution by natural selection.',
    paradigmShift:
      'Humanity discovers the exact algorithmic process—variation plus selection—that generated the entire biosphere over 3.8 billion years.',
  },
  {
    id: 'electricity',
    title: 'Commercial Electricity & Light Bulb',
    shortTitle: 'Electricity',
    yearsAgo: yaFromYear(1879),
    dateLabel: '1879',
    category: 'technological',
    tier: 3,
    summary: 'Practical incandescent lighting and AC/DC power grids electrify cities.',
    paradigmShift:
      'Clean, versatile, on-demand energy flows into every factory and home, powering the entire electronic century to come.',
  },
  {
    id: 'automobiles',
    title: 'Internal Combustion Automobile',
    shortTitle: 'Automobiles',
    yearsAgo: yaFromYear(1886),
    dateLabel: '1886',
    category: 'technological',
    tier: 3,
    summary: 'Karl Benz patents the first practical gas-powered motorcar.',
    paradigmShift:
      'Personal mechanized mobility reshapes cities, supply chains, and human daily range.',
  },
  {
    id: 'powered-flight',
    title: 'First Powered Flight',
    shortTitle: 'Powered Flight',
    yearsAgo: yaFromYear(1903.96),
    dateLabel: '1903',
    category: 'technological',
    tier: 3,
    summary: 'The Wright brothers achieve controlled, heavier-than-air flight at Kitty Hawk.',
    paradigmShift:
      'After millions of years bound to Earth’s surface, humanity conquers the sky—and within just 66 years will walk on the Moon.',
  },
  {
    id: 'relativity-quantum',
    title: 'General Relativity & Quantum Mechanics',
    shortTitle: 'Relativity & Quantum',
    yearsAgo: yaFromYear(1915),
    dateLabel: '1915–1925',
    category: 'technological',
    tier: 3,
    summary: 'Einstein, Bohr, Heisenberg, and Schrödinger rewrite physics at cosmic and atomic scales.',
    paradigmShift:
      'Quantum theory unlocks semiconductor physics, lasers, GPS, and nuclear energy—directly enabling the silicon computer age.',
  },
  {
    id: 'penicillin',
    title: 'Discovery of Penicillin',
    shortTitle: 'Penicillin',
    yearsAgo: yaFromYear(1928),
    dateLabel: '1928',
    category: 'technological',
    tier: 3,
    summary: 'Alexander Fleming discovers the first true antibiotic.',
    paradigmShift:
      'Routine bacterial infections—once fatal—become curable in days, saving hundreds of millions of lives.',
  },
  {
    id: 'turing-machine',
    title: 'Turing’s Universal Computation',
    shortTitle: 'Turing Machine',
    yearsAgo: yaFromYear(1936),
    dateLabel: '1936',
    category: 'technological',
    tier: 3,
    summary: 'Alan Turing defines the mathematical blueprint of the programmable computer.',
    paradigmShift:
      'Computation is proved universal: a single general-purpose machine can execute any algorithm expressible in symbols.',
  },
  {
    id: 'first-computer',
    title: 'First Electronic Computer (ENIAC)',
    shortTitle: 'ENIAC Computer',
    yearsAgo: yaFromYear(1945.9),
    dateLabel: '1945',
    category: 'technological',
    tier: 3,
    summary: 'General-purpose electronic digital computing runs thousands of operations per second.',
    paradigmShift:
      'Calculation leaves biological brains for electronic circuits, starting an exponential curve of compute growth that still defines our era.',
  },
  {
    id: 'transistor',
    title: 'Invention of the Transistor',
    shortTitle: 'Transistor',
    yearsAgo: yaFromYear(1947.96),
    dateLabel: '1947',
    category: 'technological',
    tier: 3,
    summary: 'Bell Labs builds the first solid-state semiconductor switch.',
    paradigmShift:
      'The fundamental building block of modern computing arrives; miniaturized by a billion-fold, it will eventually pack over 100 billion switches onto a single AI chip.',
  },
  {
    id: 'dna-structure',
    title: 'DNA Double Helix Decoded',
    shortTitle: 'DNA Structure',
    yearsAgo: yaFromYear(1953.3),
    dateLabel: '1953',
    category: 'biological',
    tier: 3,
    summary: 'Franklin, Watson, and Crick reveal the molecular code of heredity.',
    paradigmShift:
      'Biology becomes an information science: life’s 3.8-billion-year software can now be read, understood, and eventually engineered.',
  },
  {
    id: 'dartmouth-ai',
    title: 'Dartmouth Workshop Coins "AI"',
    shortTitle: 'Birth of AI Field',
    yearsAgo: yaFromYear(1956.5),
    dateLabel: '1956',
    category: 'ai',
    tier: 4,
    summary: 'McCarthy, Minsky, Shannon, and Rochester formally found Artificial Intelligence.',
    paradigmShift:
      'Scientists articulate the bold conjecture that every aspect of learning and intelligence can in principle be simulated by a machine.',
  },
  {
    id: 'moon-landing',
    title: 'Apollo 11 Moon Landing',
    shortTitle: 'Moon Landing',
    yearsAgo: yaFromYear(1969.55),
    dateLabel: 'Jul 1969',
    category: 'technological',
    tier: 3,
    summary: 'Humans set foot on another world, guided by a 74 KB Apollo Guidance Computer.',
    paradigmShift:
      'Life born in Earth’s oceans reaches another celestial body—just 66 years after the Wright brothers left the ground.',
  },
  {
    id: 'arpanet',
    title: 'ARPANET & the Birth of the Internet',
    shortTitle: 'Internet (ARPANET)',
    yearsAgo: yaFromYear(1969.82),
    dateLabel: 'Oct 1969',
    category: 'technological',
    tier: 3,
    summary: 'Packet-switched computer networking connects its first distant nodes.',
    paradigmShift:
      'Computers begin linking into a planetary nervous system that will ultimately connect billions of humans and train global-scale AI.',
  },
  {
    id: 'microprocessor',
    title: 'First Microprocessor (Intel 4004)',
    shortTitle: 'Microprocessor',
    yearsAgo: yaFromYear(1971.87),
    dateLabel: '1971',
    category: 'technological',
    tier: 3,
    summary: 'An entire CPU fits onto a single silicon chip with 2,300 transistors.',
    paradigmShift:
      'Moore’s Law goes mainstream, putting exponentially cheaper intelligence into desktops, appliances, satellites, and pockets.',
  },
  {
    id: 'world-wide-web',
    title: 'The World Wide Web',
    shortTitle: 'World Wide Web',
    yearsAgo: yaFromYear(1989.2),
    dateLabel: '1989',
    category: 'technological',
    tier: 3,
    summary: 'Tim Berners-Lee invents HTTP, HTML, and URLs at CERN.',
    paradigmShift:
      'Humanity weaves a universal, open hypertext library—assembling the vast digital corpus that future neural networks will learn from.',
  },
  {
    id: 'deep-blue',
    title: 'Deep Blue Defeats Kasparov',
    shortTitle: 'Deep Blue',
    yearsAgo: yaFromYear(1997.35),
    dateLabel: 'May 1997',
    category: 'ai',
    tier: 4,
    summary: 'IBM’s chess supercomputer defeats the reigning World Chess Champion.',
    paradigmShift:
      'Brute-force search surpasses human mastery in a classic benchmark of strategic thought, foreshadowing far broader machine intelligence.',
  },
  {
    id: 'human-genome',
    title: 'Human Genome Project Completed',
    shortTitle: 'Human Genome',
    yearsAgo: yaFromYear(2003.28),
    dateLabel: 'Apr 2003',
    category: 'biological',
    tier: 3,
    summary: 'All 3 billion base pairs of human DNA are sequenced and mapped.',
    paradigmShift:
      'Humanity reads its own biological source code for the first time, launching genomics and computational medicine.',
  },
  {
    id: 'iphone',
    title: 'The iPhone & Mobile Internet',
    shortTitle: 'iPhone',
    yearsAgo: yaFromYear(2007.49),
    dateLabel: 'Jun 2007',
    category: 'technological',
    tier: 3,
    summary: 'Pocket-sized touchscreen computers connect billions of people continuously.',
    paradigmShift:
      'Supercomputers enter billions of pockets, generating real-time global data and making digital intelligence an ambient extension of the human mind.',
  },

  // =========================================================================
  // THE AI ERA (2012 – Late 2026)
  // =========================================================================
  {
    id: 'alexnet',
    title: 'AlexNet Ignites Deep Learning',
    shortTitle: 'AlexNet',
    yearsAgo: yaFromYear(2012.75),
    dateLabel: 'Sep 2012',
    category: 'ai',
    tier: 4,
    summary: 'A GPU-trained deep convolutional network crushes the ImageNet vision benchmark.',
    paradigmShift:
      'Hand-crafted rules give way to end-to-end neural networks trained on GPUs and big data—triggering the modern deep learning revolution.',
  },
  {
    id: 'crispr',
    title: 'CRISPR-Cas9 Gene Editing',
    shortTitle: 'CRISPR',
    yearsAgo: yaFromYear(2012.48),
    dateLabel: 'Jun 2012',
    category: 'biological',
    tier: 4,
    summary: 'Doudna and Charpentier turn bacterial immunity into programmable DNA scissors.',
    paradigmShift:
      'After 3.8 billion years of blind mutation, life gains a precise, programmable editor for its own genetic code.',
  },
  {
    id: 'alphago',
    title: 'AlphaGo Masters Go',
    shortTitle: 'AlphaGo',
    yearsAgo: yaFromYear(2016.2),
    dateLabel: 'Mar 2016',
    category: 'ai',
    tier: 4,
    summary: 'DeepMind’s reinforcement learning agent defeats Lee Sedol in Go, making "Move 37".',
    paradigmShift:
      'AI demonstrates intuition and original strategic creativity in a game with more board positions than atoms in the observable universe.',
  },
  {
    id: 'transformer',
    title: 'Transformer Architecture ("Attention Is All You Need")',
    shortTitle: 'Transformers',
    yearsAgo: yaFromYear(2017.45),
    dateLabel: 'Jun 2017',
    category: 'ai',
    tier: 4,
    summary: 'Google researchers introduce self-attention, eliminating sequential bottlenecks.',
    paradigmShift:
      'The Transformer unlocks massive parallel training across thousands of accelerators—becoming the universal architecture behind LLMs, vision, audio, and biology models.',
  },
  {
    id: 'gpt-2',
    title: 'GPT-2 & Emergent Text Generation',
    shortTitle: 'GPT-2',
    yearsAgo: yaFromYear(2019.12),
    dateLabel: 'Feb 2019',
    category: 'ai',
    tier: 4,
    summary: 'Unsupervised next-token prediction begins producing coherent multi-paragraph prose.',
    paradigmShift:
      'Scaling a single simple objective—predicting the next token—begins to yield unexpected general-purpose language abilities without task-specific training.',
  },
  {
    id: 'gpt-3',
    title: 'GPT-3 & Neural Scaling Laws',
    shortTitle: 'GPT-3',
    yearsAgo: yaFromYear(2020.41),
    dateLabel: 'May 2020',
    category: 'ai',
    tier: 4,
    summary: 'A 175-billion-parameter model unlocks few-shot in-context learning.',
    paradigmShift:
      'Empirical scaling laws prove that increasing compute, data, and parameters predictably unlocks qualitatively new cognitive capabilities.',
  },
  {
    id: 'alphafold-2',
    title: 'AlphaFold 2 Solves Protein Folding',
    shortTitle: 'AlphaFold 2',
    yearsAgo: yaFromYear(2020.91),
    dateLabel: 'Nov 2020',
    category: 'ai',
    tier: 4,
    summary: 'AI predicts 3D protein structures to atomic accuracy, solving a 50-year biology grand challenge.',
    paradigmShift:
      'AI crosses from digital media into fundamental science, mapping over 200 million proteins and compressing decades of wet-lab structural biology into seconds.',
  },
  {
    id: 'github-copilot',
    title: 'GitHub Copilot & Neural Coding',
    shortTitle: 'GitHub Copilot',
    yearsAgo: yaFromYear(2021.49),
    dateLabel: 'Jun 2021',
    category: 'ai',
    tier: 4,
    summary: 'LLMs trained on code begin autocompleting entire functions in real time.',
    paradigmShift:
      'Software—the very medium used to build AI—starts becoming AI-assisted, initiating a self-accelerating engineering feedback loop.',
  },
  {
    id: 'diffusion-models',
    title: 'Diffusion Models & Generative Media',
    shortTitle: 'Diffusion AI',
    yearsAgo: yaFromYear(2022.64),
    dateLabel: 'Aug 2022',
    category: 'ai',
    tier: 4,
    summary: 'Stable Diffusion, Midjourney, and DALL·E 2 synthesize photorealistic art from text.',
    paradigmShift:
      'Visual imagination becomes instantaneously renderable in natural language, democratizing and transforming creative production.',
  },
  {
    id: 'chatgpt',
    title: 'ChatGPT Launches',
    shortTitle: 'ChatGPT',
    yearsAgo: yaFromYear(2022.91),
    dateLabel: 'Nov 2022',
    category: 'ai',
    tier: 4,
    summary: 'Conversational RLHF-aligned AI reaches 100 million users in two months.',
    paradigmShift:
      'The fastest consumer technology adoption in history brings general-purpose conversational intelligence directly to hundreds of millions of people overnight.',
  },
  {
    id: 'gpt-4',
    title: 'GPT-4 & Frontier Multimodal Models',
    shortTitle: 'GPT-4 & Multimodal',
    yearsAgo: yaFromYear(2023.2),
    dateLabel: 'Mar 2023',
    category: 'ai',
    tier: 4,
    summary: 'Frontier models pass bar exams, process images, and write complex software.',
    paradigmShift:
      'Capabilities leap from impressive novelty to reliable professional-grade synthesis across law, medicine, science, and engineering.',
  },
  {
    id: 'open-weights-wave',
    title: 'Open-Weights Frontier Explosion',
    shortTitle: 'Open-Weights AI',
    yearsAgo: yaFromYear(2023.54),
    dateLabel: 'Jul 2023',
    category: 'ai',
    tier: 4,
    summary: 'Llama 2, Mistral, and open-source ecosystems bring capable LLMs to local hardware.',
    paradigmShift:
      'Frontier intelligence ceases to be a single-lab monopoly; global open research compresses the lag between closed breakthroughs and laptop-runnable models to months.',
  },
  {
    id: 'ai-video-long-context',
    title: 'Long-Context & Photorealistic AI Video',
    shortTitle: 'AI Video & 1M Context',
    yearsAgo: yaFromYear(2024.13),
    dateLabel: 'Feb 2024',
    category: 'ai',
    tier: 4,
    summary: 'Million-token context windows (Gemini 1.5) and world-simulating video (Sora, Veo) debut.',
    paradigmShift:
      'Models can now ingest entire codebases, books, or hours of video in one prompt—and simulate 3D physical dynamics directly from pixels.',
  },
  {
    id: 'realtime-multimodal',
    title: 'Real-Time Voice & Native Multimodality',
    shortTitle: 'Real-Time Multimodal',
    yearsAgo: yaFromYear(2024.37),
    dateLabel: 'May 2024',
    category: 'ai',
    tier: 4,
    summary: 'Unified audio-vision-text models converse with human-level latency and emotion.',
    paradigmShift:
      'The text-box bottleneck dissolves: AI sees through cameras and responds in real-time voice, feeling less like a search engine and more like a collaborator.',
  },
  {
    id: 'reasoning-models',
    title: 'Test-Time Reasoning Models (o1)',
    shortTitle: 'Reasoning Models',
    yearsAgo: yaFromYear(2024.7),
    dateLabel: 'Sep 2024',
    category: 'ai',
    tier: 4,
    summary: 'Reinforcement learning on chains of thought unlocks a second scaling axis: inference-time thinking.',
    paradigmShift:
      'Models no longer merely react—they pause, plan, verify, and backtrack, jumping to Olympiad-level math, PhD science, and complex algorithmic problem solving.',
  },
  {
    id: 'ai-nobel-alphafold3',
    title: 'AI Wins Nobel Prizes & AlphaFold 3',
    shortTitle: 'AI Nobel Prizes',
    yearsAgo: yaFromYear(2024.77),
    dateLabel: 'Oct 2024',
    category: 'ai',
    tier: 4,
    summary: 'Both the Physics and Chemistry Nobel Prizes honor deep learning and protein design.',
    paradigmShift:
      'The scientific establishment formally recognizes neural networks as a foundational instrument of discovery on par with the microscope and telescope.',
  },
  {
    id: 'open-reasoning',
    title: 'Open Reasoning & Efficiency Breakthroughs',
    shortTitle: 'Open Reasoning (R1)',
    yearsAgo: yaFromYear(2025.06),
    dateLabel: 'Jan 2025',
    category: 'ai',
    tier: 4,
    summary: 'DeepSeek-R1 and open reasoning models slash inference costs by an order of magnitude.',
    paradigmShift:
      'Frontier reasoning becomes ubiquitous and cheap, accelerating global deployment across every industry and research lab.',
  },
  {
    id: 'coding-computer-agents',
    title: 'Autonomous Coding & Computer-Use Agents',
    shortTitle: 'Autonomous Agents',
    yearsAgo: yaFromYear(2025.55),
    dateLabel: 'Mid 2025',
    category: 'ai',
    tier: 4,
    summary: 'AI agents navigate browsers, terminals, and repositories to ship complete features autonomously.',
    paradigmShift:
      'AI transitions from passive advisor to active digital worker—planning multi-hour tasks, running tests, debugging failures, and operating software directly.',
  },
  {
    id: 'multi-agent-science',
    title: 'Multi-Agent Engineering & Scientific Co-Scientists',
    shortTitle: 'Agent Swarms & Science',
    yearsAgo: yaFromYear(2026.35),
    dateLabel: 'Spring 2026',
    category: 'ai',
    tier: 4,
    summary: 'Coordinated agent teams accelerate software engineering, math proofs, and drug discovery.',
    paradigmShift:
      'Intelligence becomes horizontally scalable on demand: parallel swarms of specialized agents compress months of R&D into days.',
  },
  {
    id: 'today-ai-era',
    title: 'Today: The Compounding AI Era',
    shortTitle: 'Today (AI Era)',
    yearsAgo: 0,
    dateLabel: 'Dec 2026',
    category: 'ai',
    tier: 1,
    summary: 'Major paradigm shifts now arrive in months rather than millennia.',
    paradigmShift:
      'From 9.2 billion years between the Big Bang and Earth, to 3.8 billion years for complex brains, to 300,000 years for human civilization, to mere months between frontier AI breakthroughs—you are standing at the vertical knee of the exponential curve.',
  },
];

// Ensure strictly sorted oldest -> newest (descending yearsAgo)
MILESTONES.sort((a, b) => b.yearsAgo - a.yearsAgo);

/**
 * Precompute the gap in years since the previous milestone in the full timeline
 * and also since the previous Tier 1–2 or Tier 1–3 major leap.
 */
export function getTimeSincePrevious(milestone: Milestone): {
  previous: Milestone | null;
  gapYears: number | null;
} {
  const idx = MILESTONES.findIndex((m) => m.id === milestone.id);
  if (idx <= 0) return { previous: null, gapYears: null };
  const prev = MILESTONES[idx - 1];
  return {
    previous: prev,
    gapYears: Math.max(0, prev.yearsAgo - milestone.yearsAgo),
  };
}
