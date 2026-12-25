import type { CatId } from './cat-art';

/** One thing the window in the hero shows: which chat it is, what it proves, and about how long it plays (seconds). */
export interface Story { id: string; name: string; cats: CatId[]; claim: string; line: string; secs: number }

export const STORIES: Story[] = [
  { id: 'movie', name: 'Movie night', cats: ['siamese'], claim: 'Uses your browser', line: 'It works in a real Chrome window on your computer, and asks before each new site.', secs: 15.1 },
  { id: 'shop', name: 'Shopping list', cats: ['maine-coon'], claim: 'Makes you apps', line: 'Need to see something at a glance? It builds a small app, keeps it here and keeps it up to date.', secs: 12.1 },
  { id: 'projects', name: 'Recipe app', cats: ['silver-tabby'], claim: 'Ships your code', line: 'Every job gets its own copy of your repo. You read the change, then merge it from the chat.', secs: 11.8 },
  { id: 'move', name: 'House move', cats: ['abyssinian', 'british-shorthair', 'maine-coon'], claim: 'Works as a team', line: 'Put a few of them in a group, and they sort it out between them.', secs: 12.8 },
  { id: 'trip', name: 'Lisbon trip', cats: ['orange-tabby'], claim: 'Comes with you', line: 'Start on your computer, answer from your iPhone. The iPhone app is coming soon.', secs: 16.2 },
];
