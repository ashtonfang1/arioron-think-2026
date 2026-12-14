interface Props {
  text?: string;
  /** Used when the sigil is empty or is an old emoji. */
  fallback?: string;
  color?: string;
  size?: number;
  wax?: boolean;
  className?: string;
}

function markOf(text: string | undefined, fallback: string): string {
  const letters = (text ?? '').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
  if (letters) return letters;
  const name = fallback.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
  return name || 'IC';
}

/** A printed monogram seal. Round, ruled and slightly embossed. */
export default function Seal({ text, fallback = '', color = '#211d17', size = 48, wax = false, className = '' }: Props) {
  const mark = markOf(text, fallback);
  return (
    <span
      className={`seal ${wax ? 'seal-wax' : ''} ${className}`.trim()}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(9, Math.round(size * 0.33)),
        color: wax ? '#f3e7cf' : color,
        borderColor: wax ? '#7d251b' : color,
      }}
      aria-hidden="true"
    >
      {mark}
    </span>
  );
}
