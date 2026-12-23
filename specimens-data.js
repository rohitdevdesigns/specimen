/*
 * The specimen tree: single source of truth for what the library contains.
 *
 * realm -> group -> branches -> specimens. Realms: ocean, prehistoric, myth, original.
 *
 * Rights rule: only real animals, public-domain myths and our own designs. No characters owned by
 * others (film monsters, game creatures, mascots), and no close look-alikes of them.
 *
 * specimen fields
 *   id      URL slug (specimens.html#id). Never rename once published.
 *   name    common name          sci   scientific name (species, genus or wider group)
 *   status  'drawn' | 'next' | 'planned'
 *   zone    'sunlit' (0-200 m) | 'twilight' (200-1,000 m) | 'midnight' (below 1,000 m) | 'land' | 'sky': where it lives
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
  walk: 'Walking legs',
  coil: 'Serpent coil',
};

window.SPECIMEN_TREE = [
  { realm: 'ocean', id: 'cnidarians', name: 'Jellyfish, corals and relatives', sci: 'Cnidaria', branches: [
    { name: 'True jellyfish', sci: 'Scyphozoa', specimens: [
      { realm: 'ocean', id: 'medusa', name: 'Medusa', sci: 'Medusozoa', status: 'drawn', scan: 'medusa', zone: 'twilight', rig: 'bell', brief: 'A generic jellyfish: translucent bell, scalloped margin, frilled oral arms and beaded tentacles.' },
      { realm: 'ocean', id: 'moon-jelly', name: 'Moon jelly', sci: 'Aurelia aurita', status: 'drawn', scan: 'moon-jelly', zone: 'sunlit', rig: 'bell', brief: 'Flat saucer bell, four horseshoe gonads seen from above, and a short fine fringe.' },
      { realm: 'ocean', id: 'lions-mane', name: 'Lion’s mane jelly', sci: 'Cyanea capillata', status: 'drawn', scan: 'lions-mane', zone: 'sunlit', rig: 'bell', brief: 'Eight-lobed bell over a dense mass of very long, hair-like tentacles.' },
      { realm: 'ocean', id: 'atolla', name: 'Atolla jelly', sci: 'Atolla wyvillei', status: 'drawn', scan: 'atolla', zone: 'midnight', rig: 'bell', brief: 'Deep red crown bell with one extra-long tentacle and a spinning ring of blue alarm light.' },
    ] },
    { name: 'Hydrozoans', sci: 'Hydrozoa', specimens: [
      { realm: 'ocean', id: 'giant-siphonophore', name: 'Giant siphonophore', sci: 'Praya dubia', status: 'drawn', scan: 'giant-siphonophore', zone: 'twilight', rig: 'chain', brief: 'A rope-like colony of repeated units, two swimming bells in front, trailing stinging threads.' },
      { realm: 'ocean', id: 'man-o-war', name: 'Portuguese man o’ war', sci: 'Physalia physalis', status: 'drawn', scan: 'man-o-war', zone: 'sunlit', rig: 'chain', brief: 'Gas-filled float with a pink crest, blue coiled tentacles hanging below the surface.' },
      { realm: 'ocean', id: 'crystal-jelly', name: 'Crystal jelly', sci: 'Aequorea victoria', status: 'drawn', scan: 'crystal-jelly', zone: 'sunlit', rig: 'bell', brief: 'Glass-clear bell, many straight radial canals, green points of light around the rim.' },
    ] },
    { name: 'Box jellies', sci: 'Cubozoa', specimens: [
      { realm: 'ocean', id: 'sea-wasp', name: 'Sea wasp', sci: 'Chironex fleckeri', status: 'drawn', scan: 'sea-wasp', zone: 'sunlit', rig: 'bell', brief: 'Cube-shaped bell with ribbon tentacles in four bundles, one at each corner.' },
    ] },
    { name: 'Anemones and corals', sci: 'Anthozoa', specimens: [
      { realm: 'ocean', id: 'sea-anemone', name: 'Sea anemone', sci: 'Actiniaria', status: 'drawn', scan: 'sea-anemone', zone: 'sunlit', rig: 'rooted', brief: 'Stout column with rings of soft tentacles around a central mouth.' },
      { realm: 'ocean', id: 'sea-pen', name: 'Sea pen', sci: 'Pennatuloidea', status: 'drawn', scan: 'sea-pen', zone: 'sunlit', rig: 'rooted', brief: 'Quill-shaped colony, polyp-lined leaves on a stalk, light rippling along it when touched.' },
    ] },
  ] },

  { realm: 'ocean', id: 'comb-jellies', name: 'Comb jellies', sci: 'Ctenophora', branches: [
    { name: 'With tentacles', sci: 'Tentaculata', specimens: [
      { realm: 'ocean', id: 'comb-jelly', name: 'Comb jelly', sci: 'Cydippida', status: 'drawn', scan: 'comb-jelly', zone: 'sunlit', rig: 'comb', brief: 'Egg-shaped body, eight rainbow comb rows and two long fringed tentacles.' },
      { realm: 'ocean', id: 'venus-girdle', name: 'Venus’s girdle', sci: 'Cestum veneris', status: 'drawn', scan: 'venus-girdle', zone: 'sunlit', rig: 'comb', brief: 'A long flat transparent ribbon that undulates, with comb rows along its edge.' },
      { realm: 'ocean', id: 'bloody-belly', name: 'Bloody-belly comb jelly', sci: 'Lampocteis cruentiventer', status: 'drawn', scan: 'bloody-belly', zone: 'twilight', rig: 'comb', brief: 'Lobed heart-like shape with an opaque red gut and sparkling combs.' },
    ] },
    { name: 'Without tentacles', sci: 'Nuda', specimens: [
      { realm: 'ocean', id: 'beroe', name: 'Beroe', sci: 'Beroe', status: 'drawn', scan: 'beroe', zone: 'sunlit', rig: 'comb', brief: 'Open sack with a very wide mouth, no tentacles, branching canals between the comb rows.' },
    ] },
  ] },

  { realm: 'ocean', id: 'molluscs', name: 'Squid, octopuses and sea slugs', sci: 'Mollusca', branches: [
    { name: 'Squid and cuttlefish', sci: 'Decapodiformes', specimens: [
      { realm: 'ocean', id: 'squid', name: 'Squid', sci: 'Teuthida', status: 'drawn', scan: 'squid', zone: 'twilight', rig: 'mantle', brief: 'Long mantle with fins, large ringed eyes, eight arms and two clubbed tentacles.' },
      { realm: 'ocean', id: 'firefly-squid', name: 'Firefly squid', sci: 'Watasenia scintillans', status: 'drawn', scan: 'firefly-squid', zone: 'twilight', rig: 'mantle', brief: 'Small body covered in blue light points, with bright organs at the tips of two arms.' },
      { realm: 'ocean', id: 'giant-squid', name: 'Giant squid', sci: 'Architeuthis dux', status: 'drawn', scan: 'giant-squid', zone: 'twilight', rig: 'mantle', brief: 'Huge eyes, small fins and feeding tentacles far longer than the body.' },
      { realm: 'ocean', id: 'cuttlefish', name: 'Cuttlefish', sci: 'Sepiida', status: 'drawn', scan: 'cuttlefish', zone: 'sunlit', rig: 'mantle', brief: 'Broad body with a skirt fin all the way round, W-shaped pupils and moving skin patterns.' },
    ] },
    { name: 'Octopuses and vampire squid', sci: 'Vampyropoda', specimens: [
      { realm: 'ocean', id: 'vampire-squid', name: 'Vampire squid', sci: 'Vampyroteuthis infernalis', status: 'drawn', scan: 'vampire-squid', zone: 'twilight', rig: 'mantle', brief: 'Dark webbed cloak of arms lined with soft spines, ear-like fins and large pale eyes.' },
      { realm: 'ocean', id: 'dumbo-octopus', name: 'Dumbo octopus', sci: 'Grimpoteuthis', status: 'drawn', scan: 'dumbo-octopus', zone: 'midnight', rig: 'mantle', brief: 'Round body, two flapping ear fins and a short umbrella of webbed arms.' },
      { realm: 'ocean', id: 'glass-octopus', name: 'Glass octopus', sci: 'Vitreledonella richardi', status: 'drawn', scan: 'glass-octopus', zone: 'twilight', rig: 'mantle', brief: 'Almost fully transparent, with only the eyes, optic nerves and gut visible.' },
    ] },
    { name: 'Nautiluses', sci: 'Nautilidae', specimens: [
      { realm: 'ocean', id: 'nautilus', name: 'Chambered nautilus', sci: 'Nautilus pompilius', status: 'drawn', scan: 'nautilus', zone: 'twilight', rig: 'shell', brief: 'Coiled striped shell, pinhole eye and many small arms without suckers.' },
    ] },
    { name: 'Sea slugs', sci: 'Heterobranchia', specimens: [
      { realm: 'ocean', id: 'sea-angel', name: 'Sea angel', sci: 'Clione limacina', status: 'drawn', scan: 'sea-angel', zone: 'sunlit', rig: 'wing', brief: 'Tiny clear body with an orange core, rowing with two short wings.' },
      { realm: 'ocean', id: 'blue-dragon', name: 'Blue dragon', sci: 'Glaucus atlanticus', status: 'drawn', scan: 'blue-dragon', zone: 'sunlit', rig: 'radial', brief: 'Blue and silver, floating upside down with fans of finger-like cerata.' },
    ] },
  ] },

  { realm: 'ocean', id: 'crustaceans', name: 'Crustaceans', sci: 'Crustacea', branches: [
    { name: 'Shrimp, krill and crabs', sci: 'Eucarida', specimens: [
      { realm: 'ocean', id: 'deep-sea-shrimp', name: 'Deep-sea shrimp', sci: 'Acanthephyra', status: 'drawn', scan: 'deep-sea-shrimp', zone: 'twilight', rig: 'segment', brief: 'Red armoured body, very long antennae and a cloud of glowing fluid when startled.' },
      { realm: 'ocean', id: 'krill', name: 'Antarctic krill', sci: 'Euphausia superba', status: 'drawn', scan: 'krill', zone: 'sunlit', rig: 'segment', brief: 'Translucent body, black eyes, beating swimming legs. Works best as a swarm.' },
      { realm: 'ocean', id: 'spider-crab', name: 'Japanese spider crab', sci: 'Macrocheira kaempferi', status: 'drawn', scan: 'spider-crab', zone: 'twilight', rig: 'segment', brief: 'Small rounded body carried on extremely long jointed legs.' },
    ] },
    { name: 'Isopods', sci: 'Isopoda', specimens: [
      { realm: 'ocean', id: 'giant-isopod', name: 'Giant isopod', sci: 'Bathynomus giganteus', status: 'drawn', scan: 'giant-isopod', zone: 'twilight', rig: 'segment', brief: 'Overlapping pale armour plates, triangular reflective eyes, seven pairs of legs.' },
    ] },
    { name: 'Copepods', sci: 'Copepoda', specimens: [
      { realm: 'ocean', id: 'copepod', name: 'Copepod', sci: 'Copepoda', status: 'drawn', scan: 'copepod', zone: 'sunlit', rig: 'segment', brief: 'Teardrop body, two long antennae, moves in sudden jumps.' },
    ] },
  ] },

  { realm: 'ocean', id: 'echinoderms', name: 'Starfish, urchins and sea cucumbers', sci: 'Echinodermata', branches: [
    { name: 'Star-shaped', sci: 'Ophiuroidea, Crinoidea', specimens: [
      { realm: 'ocean', id: 'brittle-star', name: 'Brittle star', sci: 'Ophiuroidea', status: 'drawn', scan: 'brittle-star', zone: 'sunlit', rig: 'radial', brief: 'Small central disc with five thin, whipping, spiny arms.' },
      { realm: 'ocean', id: 'feather-star', name: 'Feather star', sci: 'Comatulida', status: 'drawn', scan: 'feather-star', zone: 'sunlit', rig: 'radial', brief: 'Many feathered arms that swim by alternating up and down strokes.' },
    ] },
    { name: 'Urchins and cucumbers', sci: 'Echinozoa', specimens: [
      { realm: 'ocean', id: 'sea-urchin', name: 'Sea urchin', sci: 'Echinoidea', status: 'drawn', scan: 'sea-urchin', zone: 'sunlit', rig: 'radial', brief: 'Domed shell bristling with long moving spines and thin tube feet.' },
      { realm: 'ocean', id: 'swimming-cucumber', name: 'Swimming sea cucumber', sci: 'Enypniastes eximia', status: 'drawn', scan: 'swimming-cucumber', zone: 'midnight', rig: 'bell', brief: 'See-through crimson body with a webbed veil it flaps to lift off the seafloor.' },
    ] },
  ] },

  { realm: 'ocean', id: 'worms', name: 'Segmented worms', sci: 'Annelida', branches: [
    { name: 'Bristle worms', sci: 'Polychaeta', specimens: [
      { realm: 'ocean', id: 'tomopteris', name: 'Gossamer worm', sci: 'Tomopteris', status: 'drawn', scan: 'tomopteris', zone: 'twilight', rig: 'segment', brief: 'Transparent swimmer with paired paddles rippling in waves, and rare yellow light.' },
      { realm: 'ocean', id: 'tube-worm', name: 'Giant tube worm', sci: 'Riftia pachyptila', status: 'drawn', scan: 'tube-worm', zone: 'midnight', rig: 'rooted', brief: 'White tubes with red feathery plumes, clustered at hydrothermal vents.' },
      { realm: 'ocean', id: 'christmas-tree-worm', name: 'Christmas tree worm', sci: 'Spirobranchus giganteus', status: 'drawn', scan: 'christmas-tree-worm', zone: 'sunlit', rig: 'rooted', brief: 'Twin spiral crowns that snap back into the coral when disturbed.' },
    ] },
  ] },

  { realm: 'ocean', id: 'tunicates', name: 'Salps and pyrosomes', sci: 'Tunicata', branches: [
    { name: 'Open-water tunicates', sci: 'Thaliacea', specimens: [
      { realm: 'ocean', id: 'salp-chain', name: 'Salp chain', sci: 'Salpidae', status: 'drawn', scan: 'salp-chain', zone: 'sunlit', rig: 'chain', brief: 'Clear barrels with muscle bands, linked in long curling chains.' },
      { realm: 'ocean', id: 'pyrosome', name: 'Pyrosome', sci: 'Pyrosoma atlanticum', status: 'drawn', scan: 'pyrosome', zone: 'sunlit', rig: 'chain', brief: 'Hollow bumpy tube of tiny animals, blue-green light sweeping along it.' },
    ] },
  ] },

  { realm: 'ocean', id: 'fishes', name: 'Fishes, sharks and rays', sci: 'Vertebrata', branches: [
    { name: 'Deep-sea fishes', sci: 'Actinopterygii', specimens: [
      { realm: 'ocean', id: 'anglerfish', name: 'Anglerfish', sci: 'Lophiiformes', status: 'drawn', scan: 'anglerfish', zone: 'midnight', rig: 'fish', brief: 'Round body, needle teeth and a glowing lure on a rod above the mouth.' },
      { realm: 'ocean', id: 'viperfish', name: 'Viperfish', sci: 'Chauliodus sloani', status: 'drawn', scan: 'viperfish', zone: 'twilight', rig: 'fish', brief: 'Slim body, fangs too long to fit in the mouth, rows of light organs along the belly.' },
      { realm: 'ocean', id: 'lanternfish', name: 'Lanternfish', sci: 'Myctophidae', status: 'drawn', scan: 'lanternfish', zone: 'twilight', rig: 'fish', brief: 'Small, big-eyed fish with a scattered pattern of light spots. Works best as a school.' },
      { realm: 'ocean', id: 'hatchetfish', name: 'Marine hatchetfish', sci: 'Sternoptychidae', status: 'drawn', scan: 'hatchetfish', zone: 'twilight', rig: 'fish', brief: 'Thin mirror-silver blade of a body, upturned eyes and downward-facing lights.' },
      { realm: 'ocean', id: 'barreleye', name: 'Barreleye', sci: 'Macropinna microstoma', status: 'drawn', scan: 'barreleye', zone: 'twilight', rig: 'fish', brief: 'Transparent dome head with green tubular eyes that rotate inside it.' },
      { realm: 'ocean', id: 'gulper-eel', name: 'Gulper eel', sci: 'Eurypharynx pelecanoides', status: 'drawn', scan: 'gulper-eel', zone: 'midnight', rig: 'fish', brief: 'Enormous balloon mouth on a whip-like body with a glowing tail tip.' },
    ] },
    { name: 'Seahorses and seadragons', sci: 'Syngnathidae', specimens: [
      { realm: 'ocean', id: 'seahorse', name: 'Seahorse', sci: 'Hippocampus', status: 'drawn', scan: 'seahorse', zone: 'sunlit', rig: 'fish', brief: 'Upright ridged body, curled tail and a fast fluttering back fin.' },
      { realm: 'ocean', id: 'leafy-seadragon', name: 'Leafy seadragon', sci: 'Phycodurus eques', status: 'drawn', scan: 'leafy-seadragon', zone: 'sunlit', rig: 'fish', brief: 'Seahorse-like body hidden under leaf-shaped lobes that drift with the water.' },
    ] },
    { name: 'Sharks and rays', sci: 'Chondrichthyes', specimens: [
      { realm: 'ocean', id: 'lanternshark', name: 'Lanternshark', sci: 'Etmopterus', status: 'drawn', scan: 'lanternshark', zone: 'twilight', rig: 'fish', brief: 'Small dark shark with a softly glowing belly and large green eyes.' },
      { realm: 'ocean', id: 'goblin-shark', name: 'Goblin shark', sci: 'Mitsukurina owstoni', status: 'drawn', scan: 'goblin-shark', zone: 'twilight', rig: 'fish', brief: 'Long blade-like snout and a jaw that shoots forward to bite.' },
      { realm: 'ocean', id: 'manta-ray', name: 'Giant manta ray', sci: 'Mobula birostris', status: 'drawn', scan: 'manta-ray', zone: 'sunlit', rig: 'wing', brief: 'Wide triangular wings, two curled head fins and a thin tail.' },
    ] },
  ] },

  { realm: 'ocean', id: 'reptiles-mammals', name: 'Turtles and whales', sci: 'Reptilia, Mammalia', branches: [
    { name: 'Sea turtles', sci: 'Chelonioidea', specimens: [
      { realm: 'ocean', id: 'green-turtle', name: 'Green sea turtle', sci: 'Chelonia mydas', status: 'drawn', scan: 'green-turtle', zone: 'sunlit', rig: 'wing', brief: 'Smooth plated shell and long front flippers with slow, even strokes.' },
    ] },
    { name: 'Whales and dolphins', sci: 'Cetacea', specimens: [
      { realm: 'ocean', id: 'sperm-whale', name: 'Sperm whale', sci: 'Physeter macrocephalus', status: 'drawn', scan: 'sperm-whale', zone: 'twilight', rig: 'fish', brief: 'Huge square head, wrinkled skin and a slow vertical tail beat.' },
      { realm: 'ocean', id: 'blue-whale', name: 'Blue whale', sci: 'Balaenoptera musculus', status: 'drawn', scan: 'blue-whale', zone: 'sunlit', rig: 'fish', brief: 'Very long streamlined body, throat grooves and a tiny back fin.' },
    ] },
  ] },

  { realm: 'ocean', id: 'plankton', name: 'Microscopic drifters', sci: 'Protists', branches: [
    { name: 'Single-celled plankton', sci: 'Several lineages', specimens: [
      { realm: 'ocean', id: 'sea-sparkle', name: 'Sea sparkle', sci: 'Noctiluca scintillans', status: 'drawn', scan: 'sea-sparkle', zone: 'sunlit', rig: 'radial', brief: 'Clear sphere with one tentacle that flashes blue when moved. Works best in the hundreds.' },
      { realm: 'ocean', id: 'diatom', name: 'Diatom', sci: 'Bacillariophyta', status: 'drawn', scan: 'diatom', zone: 'sunlit', rig: 'shell', brief: 'Glass shell with precise repeating pores, round or boat-shaped.' },
      { realm: 'ocean', id: 'radiolarian', name: 'Radiolarian', sci: 'Radiolaria', status: 'drawn', scan: 'radiolarian', zone: 'sunlit', rig: 'shell', brief: 'Lattice sphere of silica with long symmetrical spikes.' },
    ] },
  ] },

  { realm: 'prehistoric', id: 'prehistoric-seas', name: 'Ancient seas', sci: 'Extinct marine life', branches: [
    { name: 'Cambrian oddities', sci: 'About 500 million years ago', specimens: [
      { id: 'anomalocaris', name: 'Anomalocaris', sci: 'Anomalocaris canadensis', status: 'drawn', scan: 'anomalocaris', zone: 'sunlit', rig: 'segment', brief: 'Flat body edged with rippling swimming flaps, two spiny grasping arms at the front.' },
      { id: 'opabinia', name: 'Opabinia', sci: 'Opabinia regalis', status: 'drawn', scan: 'opabinia', zone: 'sunlit', rig: 'segment', brief: 'Five stalked eyes and a long flexible nozzle with a claw at its tip.' },
      { id: 'trilobite', name: 'Trilobite', sci: 'Trilobita', status: 'drawn', scan: 'trilobite', zone: 'sunlit', rig: 'segment', brief: 'Three-lobed armoured body of overlapping plates, crawling on many small legs.' },
      { id: 'ammonite', name: 'Ammonite', sci: 'Ammonoidea', status: 'drawn', scan: 'ammonite', zone: 'twilight', rig: 'shell', brief: 'Ribbed spiral shell with a squid-like head and arms reaching out of the opening.' },
    ] },
    { name: 'Marine reptiles', sci: 'Mesozoic', specimens: [
      { id: 'plesiosaur', name: 'Plesiosaur', sci: 'Plesiosauria', status: 'drawn', scan: 'plesiosaur', zone: 'sunlit', rig: 'wing', brief: 'Long neck, small head and four large flippers that beat like wings.' },
      { id: 'mosasaur', name: 'Mosasaur', sci: 'Mosasaurus', status: 'drawn', scan: 'mosasaur', zone: 'sunlit', rig: 'fish', brief: 'Huge lizard-like body with a shark-shaped tail fin and a double row of teeth.' },
      { id: 'ichthyosaur', name: 'Ichthyosaur', sci: 'Ichthyosauria', status: 'drawn', scan: 'ichthyosaur', zone: 'twilight', rig: 'fish', brief: 'Dolphin-shaped reptile with enormous eyes and a narrow toothed snout.' },
    ] },
    { name: 'Giant fishes', sci: 'Devonian to Pliocene', specimens: [
      { id: 'megalodon', name: 'Megalodon', sci: 'Otodus megalodon', status: 'drawn', scan: 'megalodon', zone: 'sunlit', rig: 'fish', brief: 'An enormous shark with a deep, blunt snout and wide jaws full of triangular teeth.' },
      { id: 'dunkleosteus', name: 'Dunkleosteus', sci: 'Dunkleosteus terrelli', status: 'drawn', scan: 'dunkleosteus', zone: 'sunlit', rig: 'fish', brief: 'Armoured head plates and bony blades in place of teeth that shear when the jaw snaps.' },
    ] },
  ] },

  { realm: 'prehistoric', id: 'prehistoric-land', name: 'Dinosaurs and flying reptiles', sci: 'Dinosauria, Pterosauria', branches: [
    { name: 'Dinosaurs', sci: 'Dinosauria', specimens: [
      { id: 't-rex', name: 'Tyrannosaurus', sci: 'Tyrannosaurus rex', status: 'drawn', scan: 't-rex', zone: 'land', rig: 'walk', brief: 'Massive head and jaws, tiny two-fingered arms, balanced on two legs by a heavy tail.' },
      { id: 'stegosaurus', name: 'Stegosaurus', sci: 'Stegosaurus', status: 'drawn', scan: 'stegosaurus', zone: 'land', rig: 'walk', brief: 'Two rows of tall back plates and four tail spikes, with a small low head.' },
      { id: 'spinosaurus', name: 'Spinosaurus', sci: 'Spinosaurus aegyptiacus', status: 'drawn', scan: 'spinosaurus', zone: 'land', rig: 'walk', brief: 'Tall sail along the back and a long, crocodile-like snout. Spent much of its life in rivers.' },
    ] },
    { name: 'Flying reptiles', sci: 'Pterosauria', specimens: [
      { id: 'quetzalcoatlus', name: 'Quetzalcoatlus', sci: 'Quetzalcoatlus northropi', status: 'drawn', scan: 'quetzalcoatlus', zone: 'sky', rig: 'wing', brief: 'Giraffe-tall pterosaur with a huge pointed beak and leathery wings stretched from one long finger.' },
    ] },
  ] },

  { realm: 'myth', id: 'myth-sea', name: 'Sea monsters of legend', sci: 'Public-domain folklore', branches: [
    { name: 'From the deep', sci: 'Folklore and ancient texts', specimens: [
      { id: 'kraken', name: 'Kraken', sci: 'Scandinavian folklore', status: 'drawn', scan: 'kraken', zone: 'midnight', rig: 'mantle', brief: 'A squid the size of an island, arms rising around ships. Builds on the squid.' },
      { id: 'leviathan', name: 'Leviathan', sci: 'Hebrew Bible', status: 'drawn', scan: 'leviathan', zone: 'midnight', rig: 'coil', brief: 'A vast armoured serpent of the sea, scales like shields, breath that boils the water.' },
      { id: 'sea-serpent', name: 'Sea serpent', sci: 'Sailors’ legends', status: 'drawn', scan: 'sea-serpent', zone: 'sunlit', rig: 'coil', brief: 'Loops of a long body breaking the surface in a line, a maned head raised above the waves.' },
      { id: 'hydra', name: 'Hydra', sci: 'Greek myth', status: 'drawn', scan: 'hydra', zone: 'land', rig: 'coil', brief: 'Many serpent heads on one body; cutting one off grows two more.' },
    ] },
  ] },

  { realm: 'myth', id: 'myth-sky', name: 'Dragons and firebirds', sci: 'Public-domain folklore', branches: [
    { name: 'Dragons', sci: 'European and East Asian legend', specimens: [
      { id: 'western-dragon', name: 'Western dragon', sci: 'European legend', status: 'drawn', scan: 'western-dragon', zone: 'sky', rig: 'wing', brief: 'Four legs, bat-like wings, horned head and a long spined tail; breathes fire.' },
      { id: 'eastern-dragon', name: 'Eastern dragon', sci: 'Chinese legend (lóng)', status: 'drawn', scan: 'eastern-dragon', zone: 'sky', rig: 'coil', brief: 'Long wingless serpent body that flies by rippling through cloud, with whiskers and antlers.' },
    ] },
    { name: 'Firebirds', sci: 'Several traditions', specimens: [
      { id: 'phoenix', name: 'Phoenix', sci: 'Greek and Egyptian legend', status: 'drawn', scan: 'phoenix', zone: 'sky', rig: 'wing', brief: 'Bird of flame with long trailing tail feathers that burns away and rises from its own ash.' },
    ] },
  ] },

  { realm: 'original', id: 'giants', name: 'Giants', sci: 'Our own designs', branches: [
    { name: 'City-sized creatures', sci: 'Original', specimens: [
      { id: 'trench-titan', name: 'Trench titan', sci: 'Original design', status: 'drawn', scan: 'trench-titan', zone: 'land', rig: 'walk', brief: 'Crab-armoured giant wading out of the sea, lure lights hanging from antler-like horns.' },
      { id: 'reef-colossus', name: 'Reef colossus', sci: 'Original design', status: 'drawn', scan: 'reef-colossus', zone: 'sunlit', rig: 'wing', brief: 'A turtle so old a whole reef grows on its shell, with tiny fish living in the coral.' },
      { id: 'storm-ray', name: 'Storm ray', sci: 'Original design', status: 'drawn', scan: 'storm-ray', zone: 'sky', rig: 'wing', brief: 'A ray as wide as a stadium gliding above clouds, lightning crawling along its wing edges.' },
    ] },
  ] },

  { realm: 'original', id: 'companions', name: 'Pocket companions', sci: 'Our own designs', branches: [
    { name: 'Small and collectable', sci: 'Original', specimens: [
      { id: 'voltjelly', name: 'Voltjelly', sci: 'Original design', status: 'drawn', scan: 'voltjelly', zone: 'sunlit', rig: 'bell', brief: 'Palm-sized jelly that sparks when happy. Round eyes, short tentacles, a lightning-bolt rim.' },
      { id: 'cinderfin', name: 'Cinderfin', sci: 'Original design', status: 'drawn', scan: 'cinderfin', zone: 'midnight', rig: 'fish', brief: 'Small fish lit like an ember from inside, fins trailing sparks.' },
      { id: 'frostling', name: 'Frostling', sci: 'Original design', status: 'drawn', scan: 'frostling', zone: 'sunlit', rig: 'segment', brief: 'Krill-like creature with a body of frosted glass that leaves a trail of tiny ice crystals.' },
      { id: 'mossnail', name: 'Mossnail', sci: 'Original design', status: 'drawn', scan: 'mossnail', zone: 'land', rig: 'shell', brief: 'Sleepy snail with a garden on its shell that changes with the seasons.' },
    ] },
  ] },
];
