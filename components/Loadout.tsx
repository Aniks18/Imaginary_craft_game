'use client';

import { useEffect, useRef, useState } from 'react';
import { PALETTE } from '../game/draw.ts';
import { LOOKS } from '../game/fighters.ts';
import { paintArena, paintPortrait } from '../game/thumbs.ts';
import type { Imaginer } from '../lib/imagine.ts';
import type { Demo } from '../game/stage.ts';
import { cleanCode } from '../lib/duel.ts';
import type { Side } from '../lib/types.ts';

/** Two people at this device, one against the computer, or one against somebody elsewhere. */
export type Mode = 'duo' | 'bot' | 'online';
const MODES: [Mode, string][] = [['duo', '2 players'], ['bot', 'Computer'], ['online', 'Online']];
export type Setup = { looks: [number, number]; moves: [string[], string[]]; mode: Mode; arena: number };
export const FRESH: Setup = { looks: [0, 1], moves: [[...LOOKS[0].moves], [...LOOKS[1].moves]], mode: 'duo', arena: -1 };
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
  /** Online with a friend: with a code to join their game, without one to get a code. */
  friend: (code?: string) => void;
};

/** Pick a fighter, write three moves, pick an arena. */
export default function Loadout({ setup, change, imagine, demo, fight, friend }: Props) {
  const busy = useRef(false);
  const [code, setCode] = useState('');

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
          <span className="tag">{side === 0 ? (setup.mode === 'duo' ? 'P1' : 'You') : setup.mode === 'bot' ? 'CPU' : 'P2'}</span>
        </header>
        <div className="faces" role="group" aria-label="Fighter">
          {LOOKS.map((l, i) => (
            <button
              key={l.name} aria-label={l.name} title={l.name} aria-pressed={setup.looks[side] === i} disabled={setup.mode !== 'online' && setup.looks[side ? 0 : 1] === i}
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

  const online = (
    <section className="card p2 net" aria-label="Play online">
      <header><h2>Online</h2></header>
      <p>Find match: play a stranger, who sees what you cast. With a friend: share a code.</p>
      <button className="go quiet" onClick={() => friend()}>Get a code</button>
      <form onSubmit={(e) => { e.preventDefault(); if (code.length === 5) friend(code); }}>
        <input value={code} onChange={(e) => setCode(cleanCode(e.target.value))} placeholder="code" aria-label="Friend's code" spellCheck={false} autoComplete="off" autoCapitalize="characters" enterKeyHint="go" />
        <button className="go" disabled={code.length !== 5}>Join</button>
      </form>
    </section>
  );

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
        <div className="switch" role="group" aria-label="Who plays">
          {MODES.map(([mode, name]) => <button key={mode} aria-pressed={setup.mode === mode} onClick={() => change({ ...setup, mode, looks: mode !== 'online' && setup.looks[0] === setup.looks[1] ? [setup.looks[0], (setup.looks[0] + 1) % LOOKS.length] : setup.looks })}>{name}</button>)}
        </div>
        <button className="fight" onClick={fight}>{setup.mode === 'online' ? 'Find match' : 'Fight'}</button>
      </div>
      {setup.mode === 'online' ? online : card(1)}
    </div>
  );
}
