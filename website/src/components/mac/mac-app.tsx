'use client';

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { SCENES, TASK_STEPS, type Scene } from '@/lib/scenes';
import { AiLogo } from '../bits';
import { LiveCat } from '../live-cat';
import { Icon } from './icons';
import { AppPanel, TaskPane } from './panels';

/** How far a scene has got: typing the prompt, sent, working, writing the reply, the App or task under it, done. */
type Stage = 'idle' | 'typing' | 'sent' | 'working' | 'reply' | 'attach' | 'done';
type Play = { stage: Stage; typed: number; words: number; answer?: number; answered?: boolean; task: number; merged: boolean; panel: boolean };

const FRESH: Play = { stage: 'idle', typed: 0, words: 0, task: 0, merged: false, panel: false };
const FINISHED = (s: Scene): Play => ({ stage: 'done', typed: s.prompt.length, words: 1e4, task: TASK_STEPS.length, merged: false, panel: false });

export type Mood = 'ready' | 'reading' | 'working' | 'done';

/** A reply's words, with **bold** and "1. " list lines drawn as the app draws them. Only the first `words` show. */
function Rich({ text, words }: { text: string; words: number }) {
  let left = words;
  const lines = text.split('\n').map((line) => {
    const parts = line.split(' ');
    const shown = parts.slice(0, Math.max(0, left));
    left -= parts.length;
    return shown.join(' ');
  }).filter((l, i, all) => l || i < all.length - 1);
  const bold = (s: string) => s.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith('**') && p.endsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : <Fragment key={i}>{p.replace(/\*\*/g, '')}</Fragment>));
  const out: ReactNode[] = [];
  let list: ReactNode[] = [];
  const flush = () => { if (list.length) out.push(<ol key={`l${out.length}`}>{list}</ol>); list = []; };
  lines.forEach((l, i) => {
    const m = l.match(/^\d+\.\s(.*)/);
    if (m) list.push(<li key={i}>{bold(m[1])}</li>);
    else { flush(); if (l) out.push(<p key={i}>{bold(l)}</p>); }
  });
  flush();
  return <>{out}</>;
}

/** Sidebar, chat and side panel from 840px; the panel over the chat from 620px; a rail of faces below. */
const layoutOf = (w: number) => (w >= 840 ? 'w' : w >= 620 ? 'm' : 'n') as 'w' | 'm' | 'n';

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * The Surfers Mac app, drawn in the page and alive: the crew in the sidebar, a chat that types its prompt, works and
 * answers, and the App or task it brings back in the side panel. Everything you can click in the real app's chat
 * here does something (crew, App cards, the task, answers, Merge it); only the message box is for show. `at` is the
 * crew member on screen; the parent moves it, and so do clicks in the sidebar (onPick).
 */
export function MacApp({ at, auto, onPick, onMood, onDone }: { at: number; auto: boolean; onPick: (i: number) => void; onMood: (m: Mood) => void; onDone: () => void }) {
  const scene = SCENES[at];
  const [plays, setPlays] = useState<Record<string, Play>>({});
  const [run, setRun] = useState(0);
  const [size, setSize] = useState<'w' | 'm' | 'n'>('w');
  const root = useRef<HTMLDivElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const play = plays[scene.id] ?? FRESH;
  const playsRef = useRef(plays);
  /** Set by a click on the crew member already on screen: play them again from the start. */
  const replay = useRef(false);
  useEffect(() => { playsRef.current = plays; });

  /** The layout for the window's width right now (the state can lag a frame behind on the first play). */
  const measure = useCallback(() => layoutOf(root.current?.clientWidth ?? 0), []);
  const set = useCallback((id: string, p: Partial<Play>) => setPlays((all) => ({ ...all, [id]: { ...(all[id] ?? FRESH), ...p } })), []);

  // The window's own width picks the layout: sidebar, chat and side panel; panel over the chat; a rail of faces.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width;
      setSize(layoutOf(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Plays the scene on screen from the start: types, sends, works, answers, then brings its App or task.
  useEffect(() => {
    const s = SCENES[at];
    let live = true;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (async () => {
      // Back to a crew member you already watched: the chat is as they left it, like the real app.
      const again = replay.current;
      replay.current = false;
      if (!auto && !again && playsRef.current[s.id]?.stage === 'done') { onMood('done'); return; }
      if (still) { set(s.id, { ...FINISHED(s), panel: measure() === 'w' }); onMood('done'); onDone(); return; }
      set(s.id, { ...FRESH });
      onMood('ready');
      await wait(700);
      for (let i = 1; i <= s.prompt.length && live; i++) {
        set(s.id, { stage: 'typing', typed: i });
        await wait(22 + Math.random() * 38 + (s.prompt[i - 1] === ' ' ? 30 : 0));
      }
      if (!live) return;
      await wait(380);
      set(s.id, { stage: 'sent' });
      onMood('reading');
      await wait(650);
      if (!live) return;
      set(s.id, { stage: 'working' });
      onMood('working');
      await wait(1500);
      const n = wordCount(s.reply);
      for (let w = 1; w <= n && live; w++) {
        set(s.id, { stage: 'reply', words: w });
        await wait(26 + Math.random() * 30);
      }
      if (!live) return;
      await wait(350);
      set(s.id, { stage: 'attach' });
      if (s.attach.kind === 'task') {
        // The task opens beside the chat (over it on narrow windows): its list ticking off is the point.
        await wait(measure() === 'n' ? 1400 : 500);
        if (!live) return;
        set(s.id, { panel: true });
        for (let k = 1; k <= TASK_STEPS.length && live; k++) {
          await wait(950);
          set(s.id, { task: k });
        }
      } else {
        // Apps open beside the chat on wide windows; narrower, the card waits for a tap so the answers stay in view.
        await wait(900);
        if (live && measure() === 'w') set(s.id, { panel: true });
      }
      if (!live) return;
      set(s.id, { stage: 'done' });
      onMood('done');
      onDone();
    })();
    return () => { live = false; };
    // run restarts the same scene; onMood/onDone are stable from the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, run, set, measure]);

  // Keep the chat pinned to its newest line, as the app does.
  useEffect(() => {
    const el = feed.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [play.stage, play.words, play.answer, play.answered, at]);

  const pick = (i: number) => {
    if (i === at) { replay.current = true; setRun((r) => r + 1); }
    else onPick(i);
  };
  const answer = (k: number) => {
    set(scene.id, { answer: k, answered: false });
    window.setTimeout(() => set(scene.id, { answered: true }), 1300);
  };

  const sent = play.stage !== 'idle' && play.stage !== 'typing';
  const replied = ['reply', 'attach', 'done'].includes(play.stage);
  const attached = play.stage === 'attach' || play.stage === 'done';
  const typing = play.stage === 'typing' ? scene.prompt.slice(0, play.typed) : '';
  const panelOn = play.panel && attached;
  const taskReady = play.task >= TASK_STEPS.length;

  return (
    <div ref={root} className={`mac m-${size}${panelOn ? ' m-split' : ''}`}>
      <aside className="m-side">
        <div className="m-top"><span className="m-lights"><i /><i /><i /></span><span className="m-gap" /><Icon name="search" /><Icon name="plus" /></div>
        <nav className="m-crew" aria-label="Crew in the app">
          {SCENES.map((s, i) => {
            const p = plays[s.id];
            const done = p?.stage === 'done';
            return (
              <Fragment key={s.id}>
                <button type="button" className={i === at ? 'm-mate on' : 'm-mate'} onClick={() => pick(i)} aria-pressed={i === at} title={s.name}>
                  <LiveCat id={s.cat} size={size === 'n' ? 34 : 32} reach={1.6} />
                  <span className="m-mate-t">
                    <b>{s.name}<time>{s.time}</time></b>
                    <small>{i === at && play.stage === 'working' ? <em>Working…</em> : done || !p ? s.preview : s.job}</small>
                  </span>
                </button>
                {done && size !== 'n' && (
                  s.attach.kind === 'task' ? (
                    <button type="button" className="m-sub-row" onClick={() => { if (i !== at) onPick(i); set(s.id, { panel: true }); }}>
                      <i className={p.merged ? 'm-dot merged' : 'm-dot ready'} /><span>{s.attach.title}</span>
                    </button>
                  ) : (
                    <button type="button" className="m-sub-row" onClick={() => { if (i !== at) onPick(i); set(s.id, { panel: true }); }}>
                      <span className="m-tile sm" style={{ background: s.attach.tint }}>{s.attach.icon}</span><span>{s.attach.title}</span>
                    </button>
                  )
                )}
              </Fragment>
            );
          })}
        </nav>
        <div className="m-foot"><AiLogo id="claude" /><span>Claude</span><Icon name="gear" /></div>
      </aside>

      <div className="m-main">
        <div className="m-head"><span className="m-pill"><LiveCat id={scene.cat} size={20} reach={1.4} />{scene.name}<Icon name="chev" /></span></div>
        <div className="m-feed" ref={feed}>
          <div className="m-date">Today {scene.time}</div>
          {sent && <div className="m-bubble out m-pop">{scene.prompt}</div>}
          {play.stage === 'working' && (
            <div className="m-work m-pop"><i className="m-spin" /><span>{scene.working}</span></div>
          )}
          {replied && (
            <div className="m-bubble in"><Rich text={scene.reply} words={play.words} /></div>
          )}
          {attached && scene.attach.kind === 'app' && (
            <button type="button" className={panelOn ? 'm-art on m-pop' : 'm-art m-pop'} onClick={() => set(scene.id, { panel: !play.panel })}>
              <span className="m-tile" style={{ background: scene.attach.tint }}>{scene.attach.icon}</span>
              <span className="m-art-t"><em><Icon name="apps" />App</em><b>{scene.attach.title}</b><small>Keeps its data · just now</small></span>
              <span className="m-open">Open<Icon name="open" /></span>
            </button>
          )}
          {attached && scene.attach.kind === 'task' && (
            <button type="button" className="m-thread m-pop" onClick={() => set(scene.id, { panel: true })}>
              <span className="m-chip"><i className={play.merged ? 'm-dot merged' : taskReady ? 'm-dot ready' : 'm-dot run'} />{play.merged ? 'Resolved' : taskReady ? 'Ready' : 'Working'}</span>
              <span className="m-chip quiet">{scene.attach.title}</span>
              {taskReady && <span className="m-chip quiet">1 reply</span>}
            </button>
          )}
          {play.stage === 'done' && scene.ask && play.answer === undefined && (
            <div className="m-ask m-pop">
              {scene.ask.options.map(([label], k) => (
                <button key={label} type="button" onClick={() => answer(k)}>{label}</button>
              ))}
            </div>
          )}
          {scene.ask && play.answer !== undefined && (
            <>
              <div className="m-bubble out m-pop">{scene.ask.options[play.answer][0]}</div>
              {play.answered ? <div className="m-bubble in m-pop"><p>{scene.ask.options[play.answer][1]}</p></div> : <div className="m-work m-pop"><i className="m-spin" /><span>On it</span></div>}
            </>
          )}
        </div>
        <div className="m-dock">
          {attached && (
            <button type="button" className="m-chip quiet" onClick={() => set(scene.id, { panel: true })}>
              <Icon name={scene.attach.kind === 'task' ? 'task' : 'apps'} /><b>1</b> {scene.attach.kind === 'task' ? 'task' : 'App'}
            </button>
          )}
          <div className={typing ? 'm-box on' : 'm-box'}>
            <Icon name="plus" />
            <span className="m-input">{typing ? <>{typing}<i className="m-caret" /></> : <span className="m-ph-t2">Message {scene.name}</span>}</span>
            <span className="m-model"><AiLogo id="claude" />Opus 5.5 · Medium<Icon name="chev" /></span>
            <span className="m-send"><Icon name="up" /></span>
          </div>
        </div>
      </div>

      {panelOn && (
        <div className="m-panel" key={scene.id}>
          {scene.attach.kind === 'task' ? (
            <TaskPane title={scene.attach.title} done={play.task} merged={play.merged} onMerge={() => set(scene.id, { merged: true })} onClose={() => set(scene.id, { panel: false })} />
          ) : (
            <AppPanel kind={scene.attach.panel as 'tickets'} onClose={() => set(scene.id, { panel: false })} />
          )}
        </div>
      )}
    </div>
  );
}
