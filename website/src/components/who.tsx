import { AI_LOGOS, type AiId } from '@/lib/ai-logos';

/** The mark of an AI, in the colour of the words around it. */
export const Logo = ({ id }: { id: AiId }) => <svg className="ai" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={AI_LOGOS[id]} /></svg>;
