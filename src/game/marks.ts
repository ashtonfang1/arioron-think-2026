/** Roman numerals for rounds and motion numbers. The game never runs past 20. */
const TABLE: [number, string][] = [
  [20, 'XX'], [19, 'XIX'], [18, 'XVIII'], [17, 'XVII'], [16, 'XVI'], [15, 'XV'],
  [14, 'XIV'], [13, 'XIII'], [12, 'XII'], [11, 'XI'], [10, 'X'], [9, 'IX'],
  [8, 'VIII'], [7, 'VII'], [6, 'VI'], [5, 'V'], [4, 'IV'], [3, 'III'], [2, 'II'], [1, 'I'],
];

export function roman(n: number): string {
  const hit = TABLE.find(([value]) => n >= value);
  return hit ? hit[1] : 'I';
}

/** Marks for the printed record. Text glyphs, not emoji. */
export const TONE_MARKS: Record<'good' | 'bad' | 'betrayal' | 'neutral', string> = {
  good: '✓',
  bad: '✗',
  betrayal: '†',
  neutral: '·',
};

export const TONE_LEGEND = '✓ kept faith | ✗ setback | † betrayal | · held court';

/**
 * Old saves stored emoji marks. Turn them into printed marks on sight,
 * so a past run read today matches the paper edition.
 */
export function printedMarks(raw: string): string {
  const legacy: Record<string, string> = {
    '🗡': '†', '⚔': '✗', '🤝': '✓', '🏰': '·', '👑': '✓',
  };
  return Array.from(raw)
    .map((ch) => legacy[ch] ?? ch)
    .filter((ch) => '✓✗†· '.includes(ch))
    .join('');
}
