/** The few line icons the drawn app needs, in the Mac app's style (Lucide-like, 1.8 stroke). */
const PATHS: Record<string, string> = {
  x: 'M18 6 6 18M6 6l12 12',
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  check: 'M20 6 9 17l-5-5',
  merge: 'M6 21V9a9 9 0 0 0 9 9M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM18 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  next: 'M4 4v7a4 4 0 0 0 4 4h12M15 10l5 5-5 5',
  camera: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3ZM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-4.3-4.3',
  plus: 'M12 5v14M5 12h14',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  up: 'M12 19V5M5 12l7-7 7 7',
  chev: 'm6 9 6 6 6-6',
  task: 'M4 5h16v14H4ZM8 9h8M8 13h5',
  apps: 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z',
  open: 'M7 17 17 7M8 7h9v9',
  branch: 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a9 9 0 0 1-9 9',
  folder: 'M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
  dot: 'M12 12h.01',
};

export function Icon({ name }: { name: keyof typeof PATHS | string }) {
  return (
    <svg className="m-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Claude's mark, for the model picker and the sidebar's foot, in its own colour. */
export function ClaudeMark() {
  return (
    <svg className="m-i" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#D97757" d="M12 2.5l1.3 6.2 4.5-4.5-2.6 5.8 6.3-.6-5.6 3 5.6 3-6.3-.6 2.6 5.8-4.5-4.5L12 21.5l-1.3-6.2-4.5 4.5 2.6-5.8-6.3.6 5.6-3-5.6-3 6.3.6L6.2 4.2l4.5 4.5Z" />
    </svg>
  );
}
