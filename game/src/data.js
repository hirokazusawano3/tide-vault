// THE TIDE VAULT — all handcrafted content as data.
// One flooded lighthouse keeper's room, 1937. Numbers quoted on the
// Collection screen are counted live from these tables.

export const LOCKS = [
  { id: 'drawer', name: 'Lock I — The Drawer Keypad', kind: '4-digit keypad', code: '7881',
    hint: 'The painting plaque reads 1887. The logbook says the keeper wrote his year backwards, so the sea could not read it.' },
  { id: 'safe', name: 'Lock II — The Moon Safe Dial', kind: '3-turn rotary dial', code: [7, 20, 33],
    hint: 'Right to the stopped clock hour (7), left to its minutes (20), right to the tide that never came (33, circled on the chart).' },
  { id: 'door', name: 'Lock III — The Tide Door', kind: 'two keys + 3-digit keypad + power', code: '147',
    hint: 'Brass key, iron key, a live fuse — and the sampler verse: One for the harbour, Four for the foam, Seven for home.' },
];

export const ITEMS = [
  { id: 'brasskey', name: 'Brass Key', icon: '🗝', where: 'Inside the keypad drawer' },
  { id: 'ironkey', name: 'Iron Key', icon: '🔑', where: 'Inside the moon safe' },
  { id: 'screwdriver', name: 'Screwdriver', icon: '🪛', where: 'In the dark cabinet' },
  { id: 'oilcan', name: 'Oil Can', icon: '🛢', where: 'In the dark cabinet — one can, two thirsts' },
  { id: 'fuse', name: 'Brass Fuse', icon: '🔌', where: 'Inside the hollow book' },
  { id: 'magnifier', name: 'Magnifier', icon: '🔍', where: 'On the desk, by the logbook' },
  { id: 'chronometer', name: 'Gold Chronometer', icon: '⏱', where: 'In the safe — taking it costs 3 tide ticks' },
  { id: 'token1', name: 'Tide Token I', icon: '🪙', where: 'Under the desk, in the dark' },
  { id: 'token2', name: 'Tide Token II', icon: '🪙', where: 'Under the rug' },
  { id: 'token3', name: 'Tide Token III', icon: '🪙', where: 'In the fern pot' },
  { id: 'note', name: 'Torn Note', icon: '📄', where: 'In the coat pocket' },
  { id: 'photo', name: 'Storm Photograph', icon: '🖼', where: 'Behind the painting' },
];

// 24 Keeper's Log fragments — the collectible handcrafted clues & lore.
export const FRAGMENTS = [
  'I. The sea keeps receipts. So do I.',
  'II. I wrote the year backwards on the drawer. The sea reads forwards only.',
  'III. The clock stopped at the hour the light went out: seven and twenty.',
  'IV. A tide was promised on the chart that never came. I circled it: 33.',
  'V. One for the harbour, Four for the foam, Seven for home. Mother stitched it.',
  'VI. Oil is time, poured slow. Spend it on light, or spend the dark on your hands.',
  'VII. The cabinet is dark because I wanted it dark. Feel, or burn.',
  'VIII. One can of oil. The lamp is thirsty. So is the safe dial. Choose.',
  'IX. The hollow book holds the fuse. Books hide what hands forget.',
  'X. Behind the painting, the storm I survived. It owes me nothing now.',
  'XI. The rug drinks the first of the flood. Look under what drinks.',
  'XII. Tokens are for the ferry that never docks. I keep three, for luck.',
  'XIII. The fern is plastic. Even keepers tire of watering hope.',
  'XIV. The kettle whistles one tune for every storm. It has never once hurried.',
  'XV. The radio speaks when the fuse lives. It counts the way home.',
  'XVI. My coat pocket holds the note I was afraid to burn.',
  'XVII. The dial turns right, left, right — like a man changing his mind twice.',
  'XVIII. The mirror fogs with the names of the drowned. Wipe gently.',
  'XIX. The chronometer is gold, heavy, and slow to carry. Greed has a tide cost.',
  'XX. Two keys for one door: one for the keeper, one for whoever he loved.',
  'XXI. The globe spins to the island that is not on any chart.',
  'XXII. The gramophone plays one waltz. The dead dance badly, but they dance.',
  'XXIII. If the water wins, the room keeps you. Search fast, or shine bright.',
  'XXIV. Whoever reads all of this is the keeper now. The light is yours.',
];

export const ACHIEVEMENTS = [
  { id: 'firstlight', name: 'First Light', desc: 'Open the keypad drawer' },
  { id: 'safehands', name: 'Safe Hands', desc: 'Open the moon safe' },
  { id: 'oilbaron', name: 'Oil Baron', desc: 'Escape with 3 or more lamp oil left' },
  { id: 'dryboots', name: 'Dry Boots', desc: 'Escape with 15 or more tide ticks left' },
  { id: 'heir', name: "The Keeper's Heir", desc: 'Take the chronometer and escape' },
  { id: 'completionist', name: 'Completionist', desc: 'Find all 24 log fragments in one run' },
  { id: 'nolamp', name: 'Hands in the Dark', desc: 'Escape without burning any lamp oil' },
  { id: 'collector', name: 'Ferry Fare', desc: 'Collect all 3 tide tokens' },
];

export const ENDINGS = [
  { id: 'heir', name: "The Keeper's Heir", rule: 'Chronometer taken, 18+ fragments, 8+ ticks left' },
  { id: 'dry', name: 'Dry Escape', rule: 'Escape with 8 or more tide ticks left' },
  { id: 'waist', name: 'Waist-Deep Escape', rule: 'Escape with 1–7 tide ticks left' },
  { id: 'flooded', name: 'The Room Keeps You', rule: 'The tide reaches 0 before the door opens' },
];

export const HOWTO = `HOW TO PLAY — THE TIDE VAULT

You are locked in the keeper's room of a flooded lighthouse, 1937.
The tide is rising. Escape through the Tide Door before it takes the room.

THE DILEMMA IN EVERY MOVE
Every search costs TIDE TICKS — the water rising at the door.
Dark places offer you the keeper's choice, every time:
  • BURN THE LAMP — spend 1 Lamp Oil, search in 1 tick, see everything.
  • FEEL IN THE DARK — spend 0 oil, but grope for 3 ticks while water rises.
One Oil Can exists. The lamp is thirsty (+3 oil) — and so is the rusty
safe dial. You can only oil ONE of them. The other must be forced, slowly.

THE THREE LOCKS
I.   The Drawer Keypad (4 digits) — a clue hidden in plain sight.
II.  The Moon Safe (rotary dial, right-left-right) — clock & chart agree.
III. The Tide Door — Brass Key + Iron Key + live power + a 3-digit code
     stitched into the room where anyone could have read it all along.

SEARCH EVERYTHING: 21 hotspots, 24 Keeper's Log fragments, 12 items,
3 tide tokens, 8 achievements, 4 endings. Taking the Gold Chronometer
costs 3 extra ticks — greed, priced in water.

CONTROLS
Mouse: click a glowing hotspot, an inventory item, or a keypad / dial.
Keys: 1–9,0,Q,W,E,R,T,Y,U,I,O pick hotspots in order · digits type on a
keypad · ←/→ turn the dial · H = How to Play · C = Collection · M = mute
· Esc closes a panel. Everything plays offline, from these files only.`;
