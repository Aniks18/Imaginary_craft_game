'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TYPE } from '../game/draw.ts';
import { Sound } from '../game/sounds.ts';
import { type Demo, Stage } from '../game/stage.ts';
import { createImaginer, fit } from '../lib/imagine.ts';
import { acting, advance, menu, open, play } from '../lib/match.ts';
import { asGuard, botPick, RULES } from '../lib/rules.ts';
import type { Side, Spell, World } from '../lib/types.ts';
import Loadout, { FRESH, type Setup } from './Loadout.tsx';

type Caption = Parameters<Stage['onCaption']>[0];

const SAVED = 'imaginary-craft';
const MUTED = 'imaginary-craft-muted';

/** How much of the picture the controls hide, in pixels: at the bottom, and at each side when a phone is held sideways. */
function covered(panel: HTMLElement | null): [number, number] {
  if (!panel) return [0, 0];
  const middle = panel.offsetTop < 1 ? panel.querySelector<HTMLElement>('.middle') : null;
  return middle?.offsetTop ? [middle.offsetHeight, panel.querySelector<HTMLElement>('.card')!.offsetWidth] : [panel.offsetHeight, 0];
}

export default function Game({ world }: { world: World }) {
  const library = world.concepts;
  const { imagine, options } = useMemo(() => createImaginer(world), [world]);
  const [match, setMatch] = useState(menu);
  const [setup, setSetup] = useState<Setup>(FRESH);
  const [demo, setDemo] = useState<Demo | null>(null);
  const { bot, looks, arena } = setup;
  const [typed, setTyped] = useState('');
  const [chosen, setChosen] = useState(-1);
  const [botIdea, setBotIdea] = useState<Spell | null>(null);
  const [caption, setCaption] = useState<Caption>(null);
  const [error, setError] = useState('');
  const [revived, setRevived] = useState(0);

  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const seconds = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const stage = useRef<Stage | null>(null);
  const [sound] = useState(() => new Sound());
  const [muted, setMuted] = useState(false);

  /* browsers allow sound only after the first click or key */
  useEffect(() => {
    const wake = () => sound.wake();
    addEventListener('pointerdown', wake);
    addEventListener('keydown', wake);
    try { setMuted(localStorage.getItem(MUTED) === '1'); } catch { /* starts with sound on */ }
    return () => {
      removeEventListener('pointerdown', wake);
      removeEventListener('keydown', wake);
      sound.close();
    };
  }, [sound]);
  useEffect(() => { sound.muted = muted; }, [sound, muted]);
  const toggle = () => {
    setMuted(!muted);
    try { localStorage.setItem(MUTED, muted ? '0' : '1'); } catch { /* private window */ }
  };

  /* iPhones lay their keyboard over the page; the game moves into the part that is still visible */
  useEffect(() => {
    const seen = window.visualViewport;
    if (!seen) return;
    const follow = () => {
      if (seen.scale > 1.01) return; // zoomed in by hand
      const { style } = document.documentElement;
      style.setProperty('--tall', `${seen.height}px`);
      style.setProperty('--top', `${seen.offsetTop}px`);
    };
    follow();
    seen.addEventListener('resize', follow);
    seen.addEventListener('scroll', follow);
    return () => {
      seen.removeEventListener('resize', follow);
      seen.removeEventListener('scroll', follow);
    };
  }, []);

  const side = acting(match);
  const botTurn = bot && side === 1;
  const power = side === null ? 0 : match.power[side];

  /* An empty box offers the loadout; typing offers the idea itself, then close library names. */
  const found = useMemo(() => {
    if (side === null || botTurn) return [];
    const list = typed.trim() ? options(typed) : setup.moves[side].map(imagine).filter((s) => s !== null);
    return list.map((full) => ({ full, spell: fit(match.phase === 'defend' ? asGuard(full) : full, power) }));
  }, [options, imagine, typed, side, botTurn, power, match.phase, setup.moves]);
  const pick: Spell | null = found[Math.min(chosen, found.length - 1)]?.spell ?? null;
  const preview = botTurn ? (botIdea?.concept ?? null) : (pick?.concept ?? null);

  /* a phone short of memory takes the picture away while the game is in the background; draw it anew when it comes back */
  useEffect(() => {
    const c = canvas.current!;
    const lost = (e: Event) => e.preventDefault(); // asks for it back; the match itself goes on
    const back = () => setRevived((n) => n + 1);
    c.addEventListener('webglcontextlost', lost);
    c.addEventListener('webglcontextrestored', back);
    return () => {
      c.removeEventListener('webglcontextlost', lost);
      c.removeEventListener('webglcontextrestored', back);
    };
  }, []);

  useEffect(() => {
    let gone = false;
    const font = getComputedStyle(document.body).fontFamily;
    TYPE.display = getComputedStyle(document.documentElement).getPropertyValue('--display') || 'sans-serif';
    Promise.all([document.fonts.load(`700 16px ${font}`), document.fonts.load(`40px ${TYPE.display}`)]).catch(() => {}).finally(() => {
      if (gone || !canvas.current) return;
      try {
        stage.current = new Stage(canvas.current, font, () => covered(panel.current), library.map((c) => c.name).join('. ') + '. ', sound);
        stage.current.onFilmEnd = () => setMatch(advance);
        stage.current.onCaption = setCaption;
        setMatch((m) => ({ ...m }));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    });
    return () => {
      gone = true;
      stage.current?.destroy();
      stage.current = null;
    };
  }, [library, sound, revived]);

  useEffect(() => stage.current?.show({ ...match, looks, preview, demo, arena }), [match, looks, preview, demo, arena]);

  /* the loadout is remembered on this device */
  useEffect(() => {
    try {
      const old = JSON.parse(localStorage.getItem(SAVED) ?? 'null') as Setup | null;
      if (old?.looks?.length === 2 && old.moves?.every((m) => m.length === 3)) setSetup({ ...FRESH, ...old });
    } catch { /* a broken or blocked store only means starting fresh */ }
  }, []);
  const change = useCallback((next: Setup) => {
    setSetup(next);
    try { localStorage.setItem(SAVED, JSON.stringify(next)); } catch { /* private window */ }
  }, []);

  const cast = useCallback((spell: Spell | null) => {
    setMatch((m) => play(m, spell));
    setTyped('');
    setChosen(-1);
    setBotIdea(null);
  }, []);

  /* The clock. It stops while the tab is hidden. When it runs out, whatever is chosen gets cast. */
  const current = useRef<Spell | null>(null);
  useEffect(() => {
    current.current = botTurn ? botIdea : pick;
  });
  useEffect(() => {
    if (side === null) return;
    const limit = match.phase === 'attack' ? RULES.attackSeconds : RULES.defendSeconds;
    let left = limit;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      if (!document.hidden) left -= Math.min(1, (now - last) / 1000);
      last = now;
      if (stage.current) stage.current.timeLeft = Math.max(0, left / limit);
      if (seconds.current) seconds.current.textContent = String(Math.max(0, Math.ceil(left)));
      if (left <= 0) {
        clearInterval(timer);
        cast(current.current);
      }
    };
    const timer = setInterval(tick, 100);
    tick();
    input.current?.focus();
    return () => clearInterval(timer);
  }, [side, match.phase, match.round, cast]);

  useEffect(() => {
    if (!botTurn) return;
    const own = match.phase === 'attack' && Math.random() < 0.5 ? imagine(setup.moves[1][Math.floor(Math.random() * 3)]) : null;
    const idea = own ? fit(own, power) : botPick(library, power, match.phase === 'defend' ? match.attack!.concept : null);
    const think = setTimeout(() => setBotIdea(idea && match.phase === 'defend' ? asGuard(idea) : idea), 900);
    const act = setTimeout(() => cast(idea), 2900);
    return () => {
      clearTimeout(think);
      clearTimeout(act);
    };
  }, [botTurn, match.phase, match.round, match.attack, library, power, cast, imagine, setup.moves]);

  const begin = () => {
    cast(null);
    setMatch(open(Math.random() < 0.5 ? 0 : 1));
  };
  const choose = (text: string) => {
    setTyped(text + ' ');
    setChosen(0);
    input.current?.focus();
  };

  const pips = (s: Side) => {
    const spending = side === s && preview ? preview.cost : 0;
    const have = match.power[s];
    return (
      <p className={`power ${s ? 'right' : 'left'}`} aria-label={`${s ? 'Right' : 'Left'} fighter: ${match.hp[s]} health, ${have} power`}>
        <span>{'|'.repeat(Math.max(0, have - spending))}</span>
        <mark>{'|'.repeat(Math.min(have, spending))}</mark>
        <i>{'.'.repeat(RULES.power - have)}</i>
      </p>
    );
  };

  return (
    <main className={match.phase}>
      {match.phase === 'menu' ? <h1>Imaginary Craft</h1> : <h1 className="hidden">Imaginary Craft</h1>}
      <canvas className="scene" ref={canvas} role="img" aria-label="Two fighters face each other in a world painted with words" />
      <button className="sound" aria-pressed={!muted} aria-label="Sound" title={muted ? 'Sound off' : 'Sound on'} onClick={toggle}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M3 9.5v5h4l5.5 4.5V5L7 9.5z" fill="currentColor" strokeLinejoin="round" />
          {muted ? <path d="M16.5 9.5l5 5m0-5l-5 5" /> : <path d="M16 9a4.2 4.2 0 0 1 0 6M18.8 6.2a8.2 8.2 0 0 1 0 11.6" />}
        </svg>
      </button>
      {error && <p className="error" role="alert">{error}</p>}

      {match.phase !== 'menu' && (
        <>
          {pips(0)}
          {pips(1)}
        </>
      )}
      {side !== null && <span className="seconds" ref={seconds} aria-hidden="true" />}
      {caption && <p className={`caption ${caption.place}${caption.text.length > 34 ? ' tiny' : caption.text.length > 14 || /\S{9}/.test(caption.text) ? ' long' : ''}`} key={caption.text} aria-live="polite">{caption.text}{caption.note && <small>{caption.note}</small>}</p>}

      <div className="panel" ref={panel}>
        {match.phase === 'menu' ? (
          <Loadout setup={setup} change={change} imagine={imagine} demo={setDemo} fight={begin} />
        ) : match.phase === 'over' ? (
          <div className="choices">
            <button className="go" onClick={begin}>Again</button>
            <button className="go quiet" onClick={() => setMatch(menu)}>Loadout</button>
          </div>
        ) : (
          <form
            autoComplete="off"
            className={side === null || botTurn ? 'idle' : ''}
            onSubmit={(e) => {
              e.preventDefault();
              if (pick) cast(pick);
            }}
          >
            <div className="ideas" role="group" aria-label="Suggestions">
              {found.map(({ full, spell }, i) => (
                <button key={i} type="button" className={spell === pick ? 'on' : ''} onClick={() => choose(full.said ?? full.concept.name)}>
                  <span>{full.said ?? full.concept.name}</span> <b>{spell.concept.cost < full.concept.cost ? `${spell.concept.cost}/${full.concept.cost}` : full.concept.cost}</b>
                </button>
              ))}
            </div>
            <div className="line">
              <span aria-hidden="true">&gt;</span>
              <input
                ref={input}
                value={typed}
                maxLength={120}
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint="go"
                disabled={side === null || botTurn}
                placeholder={match.phase === 'defend' ? 'defend with anything...' : 'attack with anything...'}
                aria-label={match.phase === 'defend' ? 'Imagine your defense' : 'Imagine your attack'}
                onChange={(e) => {
                  sound.scene('key');
                  setTyped(e.target.value);
                  setChosen(e.target.value.trim() ? 0 : -1);
                }}
                onKeyDown={(e) => {
                  if (!found.length) return;
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    setChosen((i) => (i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length));
                    e.preventDefault();
                  } else if (e.key === 'Tab' && !e.shiftKey && found.length > 1 && typed && !typed.endsWith(' ')) {
                    choose(found[Math.max(1, chosen)].full.said!); /* completes to the closest known name */
                    e.preventDefault();
                  }
                }}
              />
              <button className="go" disabled={!pick}>Cast</button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
