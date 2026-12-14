const TITLES = ['lord', 'lady', 'ser', 'mother', 'maester', 'sir'];

/** "Lord Brakk Ironhand" -> "Brakk". Used for short buttons and labels. */
export function firstName(name: string): string {
  const parts = name.trim().split(/\s+/);
  const plain = parts.find((w) => !TITLES.includes(w.toLowerCase().replace(/[^a-z]/gi, '')));
  return plain ?? parts[0] ?? name;
}
