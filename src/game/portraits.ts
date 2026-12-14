/**
 * Painted portraits for the original council.
 * Custom rivals get a sigil instead, so the editor and JSON files stay portable.
 */
const PORTRAITS: Record<string, string> = {
  serafina: '/rivals/serafina.jpg',
  brakk: '/rivals/brakk.jpg',
  cassian: '/rivals/cassian.jpg',
  odette: '/rivals/odette.jpg',
  silas: '/rivals/silas.jpg',
  aldric: '/rivals/aldric.jpg',
};

export function portraitFor(id: string): string | null {
  return PORTRAITS[id] ?? null;
}
