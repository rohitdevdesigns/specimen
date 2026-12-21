/*
 * The specimen tree: single source of truth for what the library contains.
 *
 * group  -> branches -> specimens
 * specimen fields
 *   id      URL slug (specimens.html#id). Never rename once published.
 *   name    common name          sci   scientific name (species, genus or wider group)
 *   status  'drawn' | 'next' | 'planned'
 *   zone    'sunlit' (0-200 m) | 'twilight' (200-1,000 m) | 'midnight' (below 1,000 m): where it is typically found
 *   rig     shared animation skeleton (see RIGS); new species should reuse one where possible
 *   brief   what makes it recognisable, i.e. what the drawing has to get right
 *   scan    key in scan.js SPECIES, only for drawn specimens
 */
window.SPECIMEN_RIGS = {
  bell: 'Pulsing bell',
  comb: 'Comb rows',
  mantle: 'Mantle and arms',
  chain: 'Linked chain',
  fish: 'Fish body',
  wing: 'Wing beat',
  radial: 'Radial arms',
  segment: 'Segmented body',
  rooted: 'Rooted sway',
  shell: 'Hard shell',
};

window.SPECIMEN_TREE = [
  { id: 'cnidarians', name: 'Jellyfish, corals and relatives', sci: 'Cnidaria', branches: [
    { name: 'True jellyfish', sci: 'Scyphozoa', specimens: [
      { id: 'medusa', name: 'Medusa', sci: 'Medusozoa', status: 'drawn', scan: 'medusa', zone: 'twilight', rig: 'bell', brief: 'A generic jellyfish: translucent bell, scalloped margin, frilled oral arms and beaded tentacles.' },
      { id: 'moon-jelly', name: 'Moon jelly', sci: 'Aurelia aurita', status: 'next', zone: 'sunlit', rig: 'bell', brief: 'Flat saucer bell, four horseshoe gonads seen from above, and a short fine fringe.' },
      { id: 'lions-mane', name: 'Lion’s mane jelly', sci: 'Cyanea capillata', status: 'planned', zone: 'sunlit', rig: 'bell', brief: 'Eight-lobed bell over a dense mass of very long, hair-like tentacles.' },
      { id: 'atolla', name: 'Atolla jelly', sci: 'Atolla wyvillei', status: 'planned', zone: 'midnight', rig: 'bell', brief: 'Deep red crown bell with one extra-long tentacle and a spinning ring of blue alarm light.' },
    ] },
    { name: 'Hydrozoans', sci: 'Hydrozoa', specimens: [
      { id: 'giant-siphonophore', name: 'Giant siphonophore', sci: 'Praya dubia', status: 'next', zone: 'twilight', rig: 'chain', brief: 'A rope-like colony of repeated units, two swimming bells in front, trailing stinging threads.' },
      { id: 'man-o-war', name: 'Portuguese man o’ war', sci: 'Physalia physalis', status: 'planned', zone: 'sunlit', rig: 'chain', brief: 'Gas-filled float with a pink crest, blue coiled tentacles hanging below the surface.' },
      { id: 'crystal-jelly', name: 'Crystal jelly', sci: 'Aequorea victoria', status: 'planned', zone: 'sunlit', rig: 'bell', brief: 'Glass-clear bell, many straight radial canals, green points of light around the rim.' },
    ] },
    { name: 'Box jellies', sci: 'Cubozoa', specimens: [
      { id: 'sea-wasp', name: 'Sea wasp', sci: 'Chironex fleckeri', status: 'planned', zone: 'sunlit', rig: 'bell', brief: 'Cube-shaped bell with ribbon tentacles in four bundles, one at each corner.' },
    ] },
    { name: 'Anemones and corals', sci: 'Anthozoa', specimens: [
      { id: 'sea-anemone', name: 'Sea anemone', sci: 'Actiniaria', status: 'planned', zone: 'sunlit', rig: 'rooted', brief: 'Stout column with rings of soft tentacles around a central mouth.' },
      { id: 'sea-pen', name: 'Sea pen', sci: 'Pennatuloidea', status: 'planned', zone: 'sunlit', rig: 'rooted', brief: 'Quill-shaped colony, polyp-lined leaves on a stalk, light rippling along it when touched.' },
    ] },
  ] },

  { id: 'comb-jellies', name: 'Comb jellies', sci: 'Ctenophora', branches: [
    { name: 'With tentacles', sci: 'Tentaculata', specimens: [
      { id: 'comb-jelly', name: 'Comb jelly', sci: 'Cydippida', status: 'drawn', scan: 'comb-jelly', zone: 'sunlit', rig: 'comb', brief: 'Egg-shaped body, eight rainbow comb rows and two long fringed tentacles.' },
      { id: 'venus-girdle', name: 'Venus’s girdle', sci: 'Cestum veneris', status: 'planned', zone: 'sunlit', rig: 'comb', brief: 'A long flat transparent ribbon that undulates, with comb rows along its edge.' },
      { id: 'bloody-belly', name: 'Bloody-belly comb jelly', sci: 'Lampocteis cruentiventer', status: 'planned', zone: 'twilight', rig: 'comb', brief: 'Lobed heart-like shape with an opaque red gut and sparkling combs.' },
    ] },
    { name: 'Without tentacles', sci: 'Nuda', specimens: [
      { id: 'beroe', name: 'Beroe', sci: 'Beroe', status: 'next', zone: 'sunlit', rig: 'comb', brief: 'Open sack with a very wide mouth, no tentacles, branching canals between the comb rows.' },
    ] },
  ] },

  { id: 'molluscs', name: 'Squid, octopuses and sea slugs', sci: 'Mollusca', branches: [
    { name: 'Squid and cuttlefish', sci: 'Decapodiformes', specimens: [
      { id: 'squid', name: 'Squid', sci: 'Teuthida', status: 'drawn', scan: 'squid', zone: 'twilight', rig: 'mantle', brief: 'Long mantle with fins, large ringed eyes, eight arms and two clubbed tentacles.' },
      { id: 'firefly-squid', name: 'Firefly squid', sci: 'Watasenia scintillans', status: 'next', zone: 'twilight', rig: 'mantle', brief: 'Small body covered in blue light points, with bright organs at the tips of two arms.' },
      { id: 'giant-squid', name: 'Giant squid', sci: 'Architeuthis dux', status: 'planned', zone: 'twilight', rig: 'mantle', brief: 'Huge eyes, small fins and feeding tentacles far longer than the body.' },
      { id: 'cuttlefish', name: 'Cuttlefish', sci: 'Sepiida', status: 'planned', zone: 'sunlit', rig: 'mantle', brief: 'Broad body with a skirt fin all the way round, W-shaped pupils and moving skin patterns.' },
    ] },
    { name: 'Octopuses and vampire squid', sci: 'Vampyropoda', specimens: [
      { id: 'vampire-squid', name: 'Vampire squid', sci: 'Vampyroteuthis infernalis', status: 'next', zone: 'twilight', rig: 'mantle', brief: 'Dark webbed cloak of arms lined with soft spines, ear-like fins and large pale eyes.' },
      { id: 'dumbo-octopus', name: 'Dumbo octopus', sci: 'Grimpoteuthis', status: 'next', zone: 'midnight', rig: 'mantle', brief: 'Round body, two flapping ear fins and a short umbrella of webbed arms.' },
      { id: 'glass-octopus', name: 'Glass octopus', sci: 'Vitreledonella richardi', status: 'planned', zone: 'twilight', rig: 'mantle', brief: 'Almost fully transparent, with only the eyes, optic nerves and gut visible.' },
    ] },
    { name: 'Nautiluses', sci: 'Nautilidae', specimens: [
      { id: 'nautilus', name: 'Chambered nautilus', sci: 'Nautilus pompilius', status: 'planned', zone: 'twilight', rig: 'shell', brief: 'Coiled striped shell, pinhole eye and many small arms without suckers.' },
    ] },
    { name: 'Sea slugs', sci: 'Heterobranchia', specimens: [
      { id: 'sea-angel', name: 'Sea angel', sci: 'Clione limacina', status: 'planned', zone: 'sunlit', rig: 'wing', brief: 'Tiny clear body with an orange core, rowing with two short wings.' },
      { id: 'blue-dragon', name: 'Blue dragon', sci: 'Glaucus atlanticus', status: 'planned', zone: 'sunlit', rig: 'radial', brief: 'Blue and silver, floating upside down with fans of finger-like cerata.' },
    ] },
  ] },

  { id: 'crustaceans', name: 'Crustaceans', sci: 'Crustacea', branches: [
    { name: 'Shrimp, krill and crabs', sci: 'Eucarida', specimens: [
      { id: 'deep-sea-shrimp', name: 'Deep-sea shrimp', sci: 'Acanthephyra', status: 'planned', zone: 'twilight', rig: 'segment', brief: 'Red armoured body, very long antennae and a cloud of glowing fluid when startled.' },
      { id: 'krill', name: 'Antarctic krill', sci: 'Euphausia superba', status: 'planned', zone: 'sunlit', rig: 'segment', brief: 'Translucent body, black eyes, beating swimming legs. Works best as a swarm.' },
      { id: 'spider-crab', name: 'Japanese spider crab', sci: 'Macrocheira kaempferi', status: 'planned', zone: 'twilight', rig: 'segment', brief: 'Small rounded body carried on extremely long jointed legs.' },
    ] },
    { name: 'Isopods', sci: 'Isopoda', specimens: [
      { id: 'giant-isopod', name: 'Giant isopod', sci: 'Bathynomus giganteus', status: 'planned', zone: 'twilight', rig: 'segment', brief: 'Overlapping pale armour plates, triangular reflective eyes, seven pairs of legs.' },
    ] },
    { name: 'Copepods', sci: 'Copepoda', specimens: [
      { id: 'copepod', name: 'Copepod', sci: 'Copepoda', status: 'planned', zone: 'sunlit', rig: 'segment', brief: 'Teardrop body, two long antennae, moves in sudden jumps.' },
    ] },
  ] },

  { id: 'echinoderms', name: 'Starfish, urchins and sea cucumbers', sci: 'Echinodermata', branches: [
    { name: 'Star-shaped', sci: 'Ophiuroidea, Crinoidea', specimens: [
      { id: 'brittle-star', name: 'Brittle star', sci: 'Ophiuroidea', status: 'planned', zone: 'sunlit', rig: 'radial', brief: 'Small central disc with five thin, whipping, spiny arms.' },
      { id: 'feather-star', name: 'Feather star', sci: 'Comatulida', status: 'planned', zone: 'sunlit', rig: 'radial', brief: 'Many feathered arms that swim by alternating up and down strokes.' },
    ] },
    { name: 'Urchins and cucumbers', sci: 'Echinozoa', specimens: [
      { id: 'sea-urchin', name: 'Sea urchin', sci: 'Echinoidea', status: 'planned', zone: 'sunlit', rig: 'radial', brief: 'Domed shell bristling with long moving spines and thin tube feet.' },
      { id: 'swimming-cucumber', name: 'Swimming sea cucumber', sci: 'Enypniastes eximia', status: 'planned', zone: 'midnight', rig: 'bell', brief: 'See-through crimson body with a webbed veil it flaps to lift off the seafloor.' },
    ] },
  ] },

  { id: 'worms', name: 'Segmented worms', sci: 'Annelida', branches: [
    { name: 'Bristle worms', sci: 'Polychaeta', specimens: [
      { id: 'tomopteris', name: 'Gossamer worm', sci: 'Tomopteris', status: 'planned', zone: 'twilight', rig: 'segment', brief: 'Transparent swimmer with paired paddles rippling in waves, and rare yellow light.' },
      { id: 'tube-worm', name: 'Giant tube worm', sci: 'Riftia pachyptila', status: 'planned', zone: 'midnight', rig: 'rooted', brief: 'White tubes with red feathery plumes, clustered at hydrothermal vents.' },
      { id: 'christmas-tree-worm', name: 'Christmas tree worm', sci: 'Spirobranchus giganteus', status: 'planned', zone: 'sunlit', rig: 'rooted', brief: 'Twin spiral crowns that snap back into the coral when disturbed.' },
    ] },
  ] },

  { id: 'tunicates', name: 'Salps and pyrosomes', sci: 'Tunicata', branches: [
    { name: 'Open-water tunicates', sci: 'Thaliacea', specimens: [
      { id: 'salp-chain', name: 'Salp chain', sci: 'Salpidae', status: 'planned', zone: 'sunlit', rig: 'chain', brief: 'Clear barrels with muscle bands, linked in long curling chains.' },
      { id: 'pyrosome', name: 'Pyrosome', sci: 'Pyrosoma atlanticum', status: 'planned', zone: 'sunlit', rig: 'chain', brief: 'Hollow bumpy tube of tiny animals, blue-green light sweeping along it.' },
    ] },
  ] },

  { id: 'fishes', name: 'Fishes, sharks and rays', sci: 'Vertebrata', branches: [
    { name: 'Deep-sea fishes', sci: 'Actinopterygii', specimens: [
      { id: 'anglerfish', name: 'Anglerfish', sci: 'Lophiiformes', status: 'drawn', scan: 'anglerfish', zone: 'midnight', rig: 'fish', brief: 'Round body, needle teeth and a glowing lure on a rod above the mouth.' },
      { id: 'viperfish', name: 'Viperfish', sci: 'Chauliodus sloani', status: 'next', zone: 'twilight', rig: 'fish', brief: 'Slim body, fangs too long to fit in the mouth, rows of light organs along the belly.' },
      { id: 'lanternfish', name: 'Lanternfish', sci: 'Myctophidae', status: 'planned', zone: 'twilight', rig: 'fish', brief: 'Small, big-eyed fish with a scattered pattern of light spots. Works best as a school.' },
      { id: 'hatchetfish', name: 'Marine hatchetfish', sci: 'Sternoptychidae', status: 'planned', zone: 'twilight', rig: 'fish', brief: 'Thin mirror-silver blade of a body, upturned eyes and downward-facing lights.' },
      { id: 'barreleye', name: 'Barreleye', sci: 'Macropinna microstoma', status: 'planned', zone: 'twilight', rig: 'fish', brief: 'Transparent dome head with green tubular eyes that rotate inside it.' },
      { id: 'gulper-eel', name: 'Gulper eel', sci: 'Eurypharynx pelecanoides', status: 'planned', zone: 'midnight', rig: 'fish', brief: 'Enormous balloon mouth on a whip-like body with a glowing tail tip.' },
    ] },
    { name: 'Seahorses and seadragons', sci: 'Syngnathidae', specimens: [
      { id: 'seahorse', name: 'Seahorse', sci: 'Hippocampus', status: 'planned', zone: 'sunlit', rig: 'fish', brief: 'Upright ridged body, curled tail and a fast fluttering back fin.' },
      { id: 'leafy-seadragon', name: 'Leafy seadragon', sci: 'Phycodurus eques', status: 'planned', zone: 'sunlit', rig: 'fish', brief: 'Seahorse-like body hidden under leaf-shaped lobes that drift with the water.' },
    ] },
    { name: 'Sharks and rays', sci: 'Chondrichthyes', specimens: [
      { id: 'lanternshark', name: 'Lanternshark', sci: 'Etmopterus', status: 'planned', zone: 'twilight', rig: 'fish', brief: 'Small dark shark with a softly glowing belly and large green eyes.' },
      { id: 'goblin-shark', name: 'Goblin shark', sci: 'Mitsukurina owstoni', status: 'planned', zone: 'twilight', rig: 'fish', brief: 'Long blade-like snout and a jaw that shoots forward to bite.' },
      { id: 'manta-ray', name: 'Giant manta ray', sci: 'Mobula birostris', status: 'planned', zone: 'sunlit', rig: 'wing', brief: 'Wide triangular wings, two curled head fins and a thin tail.' },
    ] },
  ] },

  { id: 'reptiles-mammals', name: 'Turtles and whales', sci: 'Reptilia, Mammalia', branches: [
    { name: 'Sea turtles', sci: 'Chelonioidea', specimens: [
      { id: 'green-turtle', name: 'Green sea turtle', sci: 'Chelonia mydas', status: 'planned', zone: 'sunlit', rig: 'wing', brief: 'Smooth plated shell and long front flippers with slow, even strokes.' },
    ] },
    { name: 'Whales and dolphins', sci: 'Cetacea', specimens: [
      { id: 'sperm-whale', name: 'Sperm whale', sci: 'Physeter macrocephalus', status: 'planned', zone: 'twilight', rig: 'fish', brief: 'Huge square head, wrinkled skin and a slow vertical tail beat.' },
      { id: 'blue-whale', name: 'Blue whale', sci: 'Balaenoptera musculus', status: 'planned', zone: 'sunlit', rig: 'fish', brief: 'Very long streamlined body, throat grooves and a tiny back fin.' },
    ] },
  ] },

  { id: 'plankton', name: 'Microscopic drifters', sci: 'Protists', branches: [
    { name: 'Single-celled plankton', sci: 'Several lineages', specimens: [
      { id: 'sea-sparkle', name: 'Sea sparkle', sci: 'Noctiluca scintillans', status: 'planned', zone: 'sunlit', rig: 'radial', brief: 'Clear sphere with one tentacle that flashes blue when moved. Works best in the hundreds.' },
      { id: 'diatom', name: 'Diatom', sci: 'Bacillariophyta', status: 'planned', zone: 'sunlit', rig: 'shell', brief: 'Glass shell with precise repeating pores, round or boat-shaped.' },
      { id: 'radiolarian', name: 'Radiolarian', sci: 'Radiolaria', status: 'planned', zone: 'sunlit', rig: 'shell', brief: 'Lattice sphere of silica with long symmetrical spikes.' },
    ] },
  ] },
];
