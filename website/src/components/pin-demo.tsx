'use client';

import { useLayoutEffect, useRef } from 'react';
import { cx, shown, useSteps } from '@/lib/use-steps';
import { Cat } from './cat';

const NOTES = ['Make the arrow bigger', 'Make this sunset orange'];

function SpotCard({ v2 }: { v2?: boolean }) {
  return (
    <>
      <div className="page-hd"><b>Bondi Beach</b><span className="badge" data-target={v2 ? undefined : 1}>Clean</span></div>
      <div className="swell"><small>Swell</small><strong>1.6 m · 11 s</strong></div>
      <div className="tiles">
        <div className="tile"><small>Wind</small><span>14 km/h <i className="arrow" data-target={v2 ? undefined : 0}>↗</i></span></div>
        <div className="tile"><small>High tide</small><span>11:20</span></div>
      </div>
    </>
  );
}

/** Pin notes on a mock, send them, and a new version comes back. */
export function PinDemo() {
  const root = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const cur = useRef<SVGSVGElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const send = useRef<HTMLElement>(null);
  const dot1 = useRef<HTMLSpanElement>(null);
  const dot2 = useRef<HTMLSpanElement>(null);
  const { step } = useSteps(root, 13, 900);
  const prevStep = useRef(-1);

  const v2 = step >= 9;
  const notes = step >= 6 ? 0 : step >= 4 ? 2 : step >= 2 ? 1 : 0;
  const popNote = step === 2 ? 0 : step === 4 ? 1 : -1;
  const dotOn = (i: number, at = step) => at >= (i ? 4 : 2) && at < 6;

  // The cursor, dots and note popup sit over the mock, so they're placed by measuring it.
  useLayoutEffect(() => {
    const a = art.current;
    if (!a) return;
    const box = a.getBoundingClientRect();
    const spot = (el: Element | null): [number, number] => {
      if (!el) return [0, 0];
      const r = el.getBoundingClientRect();
      return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
    };
    const target = (i: number) => a.querySelector(`[data-target="${i}"]`);
    const place = (el: HTMLElement | SVGElement | null, [x, y]: [number, number]) => {
      if (!el) return;
      el.style.transform = `translate(${x}px,${y}px)`;
      el.style.visibility = 'visible';
    };
    const rest: [number, number] = [a.clientWidth * 0.5, a.clientHeight - 26];

    if (step === 0 || step === 7) place(cur.current, rest);
    if (step === 1) place(cur.current, spot(target(0)));
    if (step === 3) place(cur.current, spot(target(1)));
    if (step === 5) place(cur.current, spot(send.current));
    [dot1.current, dot2.current].forEach((d, i) => {
      if (dotOn(i) && !dotOn(i, prevStep.current)) place(d, spot(target(i)));
    });
    if (popNote >= 0 && pop.current) {
      const [x, y] = spot(target(popNote));
      const w = pop.current.offsetWidth;
      place(pop.current, [Math.max(8, Math.min(x - w / 2, a.clientWidth - w - 8)), y + 20]);
    }
    prevStep.current = step;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <div className={cx('ui u-split', v2 && 'is-v2')} ref={root}>
      <div className="u-main">
        <div className="u-title"><span><Cat id="calico" size={24} />Spot card mock</span></div>
        {/* Every message keeps its place and only fades in, so the chat never moves (no layout shift). */}
        <div className="u-chat pchat">
          <div className={cx('msg art-card', shown(step, 0))}>
            <span className="thumb"><i /></span><div><b>Spot card mock</b><small>Page · v1</small></div><em>Open ↗</em>
          </div>
          <div className={cx('msg u-me notes-msg', shown(step, 6))}>
            <span><i>1</i>{NOTES[0]}</span><span><i>2</i>{NOTES[1]}</span>
          </div>
          <div className="slot">
            <div className={cx('msg u-work', shown(step, 7, 9))}><i />Working</div>
            <div className={cx('msg art-card', shown(step, 9))}>
              <span className="thumb"><i style={{ background: '#E64B23' }} /></span><div><b>Spot card mock</b><small>Page · v2</small></div><em>Open ↗</em>
            </div>
          </div>
        </div>
        <div className="u-box" aria-hidden="true">Message Spot card mock<i>↑</i></div>
      </div>
      <div className="u-pane">
        <div className="pane-hd">Spot card mock <small>{v2 ? 'Page · v2' : 'Page · v1'}</small><span className="wbtn">Comment</span></div>
        <div className="canvas" ref={art}>
          <div className="page v1"><SpotCard /></div>
          <div className="page v2" aria-hidden="true"><SpotCard v2 /></div>
          <span className={cx('pinn', dotOn(0) && 'in')} ref={dot1}>1</span>
          <span className={cx('pinn', dotOn(1) && 'in')} ref={dot2}>2</span>
          <div className={cx('pop', popNote >= 0 && 'in')} ref={pop}>
            <span>{step >= 2 ? NOTES[step >= 4 ? 1 : 0] : ''}</span><span className="wbtn">Add</span>
          </div>
          <svg className="cur" ref={cur} aria-hidden="true"><use href="#i-cur" /></svg>
        </div>
        <div className="pane-ft">
          <div className={cx('u-box', notes > 0 && 'ready')}>
            <span>{notes ? `Send ${notes} note${notes > 1 ? 's' : ''}, or add a message` : 'Click the artifact to pin a note'}</span>
            <i ref={send}>↑</i>
          </div>
        </div>
      </div>
    </div>
  );
}
