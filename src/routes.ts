export interface RouteDef {
  path: string;
  label: string;
  title: string;
}

export const ROUTES: RouteDef[] = [
  { path: '/play', label: 'Play', title: 'Play — Iron Council' },
  { path: '/council', label: 'Council', title: 'Council Editor — Iron Council' },
  { path: '/rules', label: 'Rules', title: 'How to Play — Iron Council' },
  { path: '/codex', label: 'Codex', title: 'Codex — Iron Council' },
  { path: '/about', label: 'About', title: 'About — Iron Council' },
];

const HOME_TITLE = 'The Iron Council — Keep Your Word. Or Keep the Throne.';
const NOT_FOUND_TITLE = 'Page not found — Iron Council';

export function titleFor(path: string): string {
  if (path === '/') return HOME_TITLE;
  return ROUTES.find((r) => r.path === path)?.title ?? NOT_FOUND_TITLE;
}
