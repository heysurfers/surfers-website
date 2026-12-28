/** The crew sitting on the first window, left to right. The ids are chats in the window. */
export const CAST = [
  { id: 'hub', name: 'Recipe app' },
  { id: 'shop', name: 'Shopping list' },
  { id: 'plan', name: 'Lisbon trip' },
  { id: 'money', name: 'Money' },
  { id: 'movie', name: 'Movie night' },
];

/** The chats the first window goes round by itself: some life, some work. */
export const TOUR = ['plan', 'hub', 'money'];

/** The chapters: which chat the window beside them plays, and what it proves. */
export const STORIES: { id: string; claim: string; line: string }[] = [
  { id: 'movie', claim: 'Uses your browser', line: 'It works in a real Chrome window on your computer, and you can watch it or take over. It asks before each new site.' },
  { id: 'shop', claim: 'Makes you apps', line: 'Need to see something at a glance? It builds a small app, keeps it in the chat and keeps it up to date.' },
  { id: 'code', claim: 'Ships your code', line: 'Every task gets its own copy of your repo. Read the change next to the chat, then merge it.' },
  { id: 'move', claim: 'Works as a team', line: 'Put a few of them in a group, and they sort it out between them.' },
  { id: 'trip', claim: 'Comes with you', line: 'Start on your computer, answer from your iPhone. The iPhone app is coming soon.' },
];
