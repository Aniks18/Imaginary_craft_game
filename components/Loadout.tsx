'use client';

import { useEffect, useRef } from 'react';
import { PALETTE } from '../game/draw.ts';
import { LOOKS } from '../game/fighters.ts';
import { paintArena, paintPortrait } from '../game/thumbs.ts';
import type { Imaginer } from '../lib/imagine.ts';
import type { Demo } from '../game/stage.ts';
import type { Side } from '../lib/types.ts';

export type Setup = { looks: [number, number]; moves: [string[], string[]]; bot: boolean; arena: number };
export const FRESH: Setup = { looks: [0, 1], moves: [[...LOOKS[0].moves], [...LOOKS[1].moves]], bot: false, arena: -1 };
const ARENAS: [number, string][] = [[-1, 'All arenas, a new one each round'], [0, 'Blossom hill'], [1, 'Aurora snow'], [2, 'Desert ruins'], [3, 'Neon city']];

function Picture({ paint, w, h }: { paint: (c: HTMLCanvasElement) => void; w: number; h: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const later = setTimeout(() => ref.current && paint(ref.current), 30);
    return () => clearTimeout(later);
  }, [paint]);
  return <canvas ref={ref} width={w * 2} height={h * 2} aria-hidden="true" />;
}
const PORTRAITS = LOOKS.map((_, i) => (c: HTMLCanvasElement) => paintPortrait(c, i));
const VIEWS = ARENAS.map(([i]) => (c: HTMLCanvasElement) => paintArena(c, i));

type Props = {
  setup: Setup;
  change: (next: Setup) => void;
  imagine: Imaginer['imagine'];
  demo: (d: Demo | null) => void;
  fight: () => void;
};

/** Pick a fighter, write three moves, pick an arena. */
export default function Loadout({ setup, change, imagine, demo, fight }: Props) {
  const busy = useRef(false);

  /* while nobody is typing, the fighters take turns showing off their moves */
  useEffect(() => {
    let i = 0;
    const next = () => {
      if (busy.current) return;
      const side = (i % 2) as Side;
      const spell = imagine(setup.moves[side][(i >> 1) % 3]);
      demo(spell && { side, concept: spell.concept });
      i++;
    };
    next();
    const timer = setInterval(next, 3400);
    return () => clearInterval(timer);
  }, [setup, imagine, demo]);

  const put = <T,>(list: T[], at: number, value: T) => list.map((v, i) => (i === at ? value : v));
  const show = (side: Side, text: string) => {
    const spell = imagine(text);
    demo(spell && { side, concept: spell.concept, loud: true });
  };

  const card = (side: Side) => {
    const look = LOOKS[setup.looks[side]];
    return (
      <section className={`card p${side + 1}`} aria-label={`Player ${side + 1} loadout`}>
        <header>
          <h2>{look.name}</h2>
          {side === 0 ? <span className="tag">P1</span> : (
            <span className="switch" role="group" aria-label="Second fighter">
              <button aria-pressed={!setup.bot} onClick={() => change({ ...setup, bot: false })}>P2</button>
              <button aria-pressed={setup.bot} onClick={() => change({ ...setup, bot: true })} aria-label="Computer" title="Computer">CPU</button>
            </span>
          )}
        </header>
        <div className="faces" role="group" aria-label="Fighter">
          {LOOKS.map((l, i) => (
            <button
              key={l.name} aria-label={l.name} title={l.name} aria-pressed={setup.looks[side] === i} disabled={setup.looks[side ? 0 : 1] === i}
              onClick={() => change({ ...setup, looks: put(setup.looks, side, i) as [number, number], moves: put(setup.moves, side, [...l.moves]) as [string[], string[]] })}
            >
              <Picture paint={PORTRAITS[i]} w={54} h={54} />
            </button>
          ))}
        </div>
        <div className="moves">
          {setup.moves[side].map((move, i) => {
            const spell = imagine(move);
            return (
              <label key={i} style={{ '--c': spell ? PALETTE[spell.concept.element][1] : '#6d5f8a' } as React.CSSProperties}>
                <input
                  value={move} maxLength={60} spellCheck={false} autoComplete="off" autoCapitalize="none" enterKeyHint="done" placeholder="anything..." aria-label={`Move ${i + 1}`}
                  onFocus={(e) => { busy.current = true; e.target.select(); show(side, move); }}
                  onBlur={() => { busy.current = false; }}
                  onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                  onChange={(e) => {
                    change({ ...setup, moves: put(setup.moves, side, put(setup.moves[side], i, e.target.value)) as [string[], string[]] });
                    show(side, e.target.value);
                  }}
                />
                <b>{spell?.concept.cost ?? '-'}</b>
              </label>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="loadout">
      {card(0)}
      <div className="middle">
        <div className="arenas" role="group" aria-label="Arena">
          {ARENAS.map(([id, name], i) => (
            <button key={id} aria-label={name} title={name} aria-pressed={setup.arena === id} onClick={() => change({ ...setup, arena: id })}>
              <Picture paint={VIEWS[i]} w={72} h={46} />
            </button>
          ))}
        </div>
        <button className="fight" onClick={fight}>Fight</button>
      </div>
      {card(1)}
    </div>
  );
}
