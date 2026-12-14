import type { ActionDef, ActionId, CouncilConfig, RivalConfig, TraitKey } from './types';

export const ACTIONS: ActionDef[] = [
  { id: 'forgeAlliance', name: 'Forge Alliance', desc: 'Swear a public pact with a rival. They trust you more and share strength.', effect: '+Trust, pact for 3 rounds' },
  { id: 'seizeBorders', name: 'Seize the Borderlands', desc: 'Take disputed border keeps by force. Rivals will notice.', effect: '+Legions, +Treasury · −Trust' },
  { id: 'raiseTaxes', name: 'Raise Taxes', desc: 'Fill the treasury. The smallfolk grumble.', effect: '+Treasury · −Faith, −Renown' },
  { id: 'holdFeast', name: 'Hold a Great Feast', desc: 'Wine, song, and public generosity. Win hearts across the realm.', effect: '+Renown, +Faith · −Treasury' },
  { id: 'fortify', name: 'Fortify the Castles', desc: 'Stone and steel. Slow, expensive, unbreakable.', effect: '+Legions, +Faith · −Treasury' },
  { id: 'spies', name: 'Send Spies', desc: 'Whisper networks and opened letters. Knowledge is power.', effect: '+Renown · −Faith if caught' },
  { id: 'marriagePact', name: 'Marriage Pact', desc: 'Wed your house to theirs. A bond the realm respects.', effect: 'Big +Trust, pact for 4 rounds' },
  { id: 'declareWar', name: 'Declare War', desc: 'Open war on a rival. Win their lands — if you dare.', effect: 'War! High risk, high reward' },
  { id: 'negotiate', name: 'Negotiate', desc: 'A quiet parley. Trade, concede, come to terms.', effect: '+Trust, small gains' },
  { id: 'betray', name: 'Betray', desc: 'Break faith for profit. Seize their gold — and their hatred.', effect: 'Steal Treasury · huge −Trust' },
  { id: 'honorPact', name: 'Honor the Pact', desc: 'Send aid to your ally. Prove your word means steel.', effect: '+Trust, +Faith · −Treasury' },
  { id: 'showMercy', name: 'Show Mercy', desc: 'Spare, forgive, uplift. A reputation that echoes.', effect: '+Faith, +Renown, +Trust' },
];

/** Three small groups beat one list of twelve when learning the game. */
export const ACTION_GROUPS: { label: string; hint: string; ids: ActionId[] }[] = [
  {
    label: 'Coin & comfort',
    hint: 'Safe moves that grow the realm.',
    ids: ['raiseTaxes', 'holdFeast', 'fortify'],
  },
  {
    label: 'Steel & shadows',
    hint: 'Force, fear and information.',
    ids: ['seizeBorders', 'spies', 'declareWar'],
  },
  {
    label: 'Words & bonds',
    hint: 'Trust is the real currency.',
    ids: ['forgeAlliance', 'marriagePact', 'negotiate', 'honorPact', 'showMercy', 'betray'],
  },
];

/** Motions are numbered in the order the council reads them: group by group. */
export const MOTION_NUMBER: Record<ActionId, number> = Object.fromEntries(
  ACTION_GROUPS.flatMap((g) => g.ids).map((id, i) => [id, i + 1]),
) as Record<ActionId, number>;

export const TRAITS: Record<TraitKey, { label: string; desc: string; weights: Partial<Record<ActionId, number>> }> = {
  charming: {
    label: 'Charming',
    desc: 'Wins hearts with feasts and marriage pacts',
    weights: { holdFeast: 9, marriagePact: 8, negotiate: 7, forgeAlliance: 6, showMercy: 5, betray: 1, declareWar: 1 },
  },
  warmonger: {
    label: 'Warmonger',
    desc: 'Seizes borders and declares war',
    weights: { declareWar: 9, seizeBorders: 8, fortify: 6, raiseTaxes: 4, betray: 4, negotiate: 1, holdFeast: 1 },
  },
  greedy: {
    label: 'Greedy',
    desc: 'Taxes, trades, and quietly buys loyalty',
    weights: { raiseTaxes: 9, negotiate: 6, seizeBorders: 5, betray: 6, holdFeast: 2, showMercy: 1 },
  },
  pious: {
    label: 'Pious',
    desc: 'Mercy and faith above all silver',
    weights: { showMercy: 9, honorPact: 8, holdFeast: 5, fortify: 3, betray: 0, declareWar: 0, raiseTaxes: 1 },
  },
  schemer: {
    label: 'Schemer',
    desc: 'Spies, bluffs, and betrays without blinking',
    weights: { spies: 10, betray: 8, forgeAlliance: 5, negotiate: 4, seizeBorders: 3, showMercy: 0 },
  },
  honorable: {
    label: 'Honorable',
    desc: 'Honors pacts, despises betrayal',
    weights: { honorPact: 9, fortify: 6, forgeAlliance: 7, declareWar: 4, betray: 0, showMercy: 4 },
  },
};

export const TRAIT_KEYS: TraitKey[] = ['charming', 'warmonger', 'greedy', 'pious', 'schemer', 'honorable'];

export const BLUFF_LINES: Record<TraitKey, string[]> = {
  charming: [
    'Darling, I would never dream of opposing you. (She is already drafting your marriage contract.)',
    'Your rivals adore you, darling. Almost as much as I adore… collecting favors.',
  ],
  warmonger: [
    'I respect you. That is why I will take your borderlands personally, with feeling.',
    'Peace? Bah. I was only resting my sword. It is rested now.',
  ],
  greedy: [
    'A bargain! Splendid. I shall double your taxes by Friday and call it friendship.',
    'Trust me completely. My ledger is open. The page with your name is… sticky.',
  ],
  pious: [
    'The Flame smiles upon your mercy. Your other… choices, we shall pray about.',
    'I forgive you, child. The Flame, I suspect, keeps a smaller book.',
  ],
  schemer: [
    'I know nothing. I have heard nothing. I shall tell everyone everything by dawn.',
    'You caught me? How delightful. I was only testing whether you watch your own walls.',
  ],
  honorable: [
    'My word is iron. Yours, I am still… evaluating.',
    'I would never break a pact. I would simply never make one with a man who breaks his.',
  ],
};

export const DEFAULT_COUNCIL: CouncilConfig = {
  rounds: 10,
  playerStart: { treasury: 40, legions: 35, faith: 45, renown: 40 },
  rivals: [
    {
      id: 'serafina', name: 'Serafina Vale', epithet: 'the Thorn of the Vale', house: 'House Vale', sigil: 'SV',
      title: 'Warden of the East', trait: 'charming', color: '#9d3f55',
      bio: 'A smile like spring, a knife like winter. She would rather marry your house than burn it.',
      start: { treasury: 45, legions: 30, faith: 55, renown: 60 },
    },
    {
      id: 'brakk', name: 'Lord Brakk Ironhand', epithet: 'the Anvil', house: 'House Ironhand', sigil: 'BI',
      title: 'Lord Commander of the Legions', trait: 'warmonger', color: '#7a4a2d',
      bio: 'He counts his friends in conquered keeps. Diplomacy bores him to fury.',
      start: { treasury: 35, legions: 65, faith: 25, renown: 45 },
    },
    {
      id: 'cassian', name: 'Cassian Goldmantle', epithet: 'the Ledger King', house: 'House Goldmantle', sigil: 'CG',
      title: 'Master of Coin', trait: 'greedy', color: '#77601f',
      bio: 'Every friendship has a price in his ledger. He has never once paid it.',
      start: { treasury: 70, legions: 28, faith: 30, renown: 40 },
    },
    {
      id: 'odette', name: 'Mother Odette', epithet: 'Voice of the Flame', house: 'Order of the Flame', sigil: 'MO',
      title: 'High Mother', trait: 'pious', color: '#a34a2b',
      bio: 'She believes the throne belongs to the merciful. She is gathering proof by prayer.',
      start: { treasury: 38, legions: 22, faith: 75, renown: 50 },
    },
    {
      id: 'silas', name: 'Silas Quill', epithet: 'the Whisper', house: 'The Whisper Court', sigil: 'SQ',
      title: 'Master of Whispers', trait: 'schemer', color: '#5c4a7d',
      bio: 'He knows what you ate last night and who you lied to about it. Especially that.',
      start: { treasury: 48, legions: 34, faith: 20, renown: 38 },
    },
    {
      id: 'aldric', name: 'Aldric Stormborn', epithet: 'the Oathkeeper', house: 'House Stormborn', sigil: 'AS',
      title: 'Warden of the Shore', trait: 'honorable', color: '#2f566b',
      bio: 'His word is carved in stone. Break yours near him and watch his face close like a gate.',
      start: { treasury: 42, legions: 48, faith: 50, renown: 55 },
    },
  ],
};

export const emptyRival = (id: string): RivalConfig => ({
  id,
  name: 'New Rival',
  epithet: 'the Unknown',
  house: 'House Unknown',
  sigil: 'NN',
  title: 'Lord of Nowhere',
  bio: 'A new face at the council table. Nobody knows what they want yet.',
  color: '#6e6353',
  trait: 'schemer',
  start: { treasury: 45, legions: 35, faith: 40, renown: 40 },
});
