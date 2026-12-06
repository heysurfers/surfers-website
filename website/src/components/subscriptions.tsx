'use client';

import { useEffect, useRef, useState } from 'react';
import type { AiId } from '@/lib/ai-logos';
import type { CatId } from '@/lib/cat-art';
import { AiLogo } from './bits';
import { LiveCat } from './live-cat';
import { Icon } from './mac/icons';

/**
 * Your AIs as the app lists them. Claude, ChatGPT and Antigravity report their plan limits through their own
 * programs (the app's plan-usage.ts); Grok reports none, so it gets no meter.
 */
const AIS: { id: AiId; name: string; maker: string; used?: number; resets?: string }[] = [
  { id: 'claude', name: 'Claude', maker: 'Anthropic', used: 38, resets: 'resets Monday' },
  { id: 'chatgpt', name: 'ChatGPT', maker: 'OpenAI', used: 61, resets: 'resets Thursday' },
  { id: 'antigravity', name: 'Antigravity', maker: 'Google', used: 24, resets: 'resets in 3 h' },
  { id: 'grok', name: 'Grok', maker: 'xAI' },
];

type Pick = { ai: AiId; model: string };
const MODELS: Pick[] = [
  { ai: 'claude', model: 'Opus 5.5' },
  { ai: 'claude', model: 'Sonnet 5.5' },
  { ai: 'chatgpt', model: 'ChatGPT' },
  { ai: 'antigravity', model: 'Antigravity' },
  { ai: 'grok', model: 'Grok' },
];

const CREW: { cat: CatId; name: string; job: string; pick: number }[] = [
  { cat: 'british-shorthair', name: 'Web app', job: 'Bug fixes and pull requests', pick: 0 },
  { cat: 'bombay', name: 'Price watch', job: 'Your shopping list, at the best price', pick: 2 },
  { cat: 'orange-tabby', name: 'Lisbon trip', job: 'Flights and stays', pick: 3 },
  { cat: 'calico', name: 'Newsletter', job: 'Drafts every Friday', pick: 4 },
];

const label = (p: Pick) => (p.ai === 'claude' ? `Claude · ${p.model}` : p.model);

/**
 * All your AI subscriptions in one place: the plans you already pay for, connected side by side with their limits,
 * and a different AI for each crew member. The menus work; when it first scrolls in, it changes one crew member's
 * AI by itself to show how.
 */
export function Subscriptions() {
  const [picks, setPicks] = useState(CREW.map((c) => c.pick));
  const [open, setOpen] = useState<number | null>(null);
  const [lit, setLit] = useState<AiId | null>(null);
  const [shown, setShown] = useState(false);
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  // Fill the meters when it scrolls in, then show a switch once, unless you got there first.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const timers: number[] = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setShown(true);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timers.push(window.setTimeout(() => { if (!touched.current) setOpen(1); }, 1800));
      timers.push(window.setTimeout(() => { if (!touched.current) choose(1, 1, false); }, 3200));
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);

  function choose(i: number, m: number, byYou = true) {
    if (byYou) touched.current = true;
    setPicks((p) => p.map((v, k) => (k === i ? m : v)));
    setOpen(null);
    setLit(MODELS[m].ai);
    window.setTimeout(() => setLit(null), 1200);
  }

  const users = (id: AiId) => picks.filter((m) => MODELS[m].ai === id).length;

  return (
    <div className={shown ? 'subs on' : 'subs'} ref={box}>
      <div className="subs-card mtok">
        <div className="subs-h"><b>Your AIs</b><span>{AIS.length} connected</span></div>
        {AIS.map((a) => (
          <div key={a.id} className={lit === a.id ? 'sub-ai lit' : 'sub-ai'}>
            <span className="sub-lg"><AiLogo id={a.id} /></span>
            <div className="sub-nm"><b>{a.name}</b><small>{a.maker} · {users(a.id) ? `${users(a.id)} crew member${users(a.id) > 1 ? 's' : ''}` : 'ready'}</small></div>
            {a.used !== undefined ? (
              <div className="sub-use">
                <div className="sub-meter"><i style={{ transform: `scaleX(${shown ? a.used / 100 : 0})` }} /></div>
                <small>{a.used}% of this week · {a.resets}</small>
              </div>
            ) : (
              <div className="sub-use"><small>Connected</small></div>
            )}
          </div>
        ))}
        <p className="subs-ft"><Icon name="check" />Hit a limit? Tasks wait for the reset and you hear when it’s back.</p>
      </div>

      <div className="subs-card mtok">
        <div className="subs-h"><b>Each crew member, its own AI</b><span>Tap to change</span></div>
        {CREW.map((c, i) => {
          const p = MODELS[picks[i]];
          return (
            <div key={c.name} className="sub-crew">
              <LiveCat id={c.cat} size={36} reach={1.6} />
              <div className="sub-nm"><b>{c.name}</b><small>{c.job}</small></div>
              <div className="sub-pickw">
                <button type="button" className={open === i ? 'sub-pick on' : 'sub-pick'} aria-expanded={open === i} onClick={() => { touched.current = true; setOpen(open === i ? null : i); }}>
                  <AiLogo id={p.ai} /><span key={label(p)}>{label(p)}</span><Icon name="chev" />
                </button>
                {open === i && (
                  <div className="sub-menu" role="menu">
                    {MODELS.map((m, k) => (
                      <button key={label(m)} type="button" role="menuitem" className={k === picks[i] ? 'on' : ''} onClick={() => choose(i, k)}>
                        <AiLogo id={m.ai} />{label(m)}{k === picks[i] && <Icon name="check" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <p className="subs-ft"><Icon name="check" />Or switch it beside Send, just for one message.</p>
      </div>
    </div>
  );
}
