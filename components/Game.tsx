'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TYPE } from '../game/draw.ts';
import { LOOKS } from '../game/fighters.ts';
import { BUZZ, buzz, canBuzz } from '../game/buzz.ts';
import { Sound } from '../game/sounds.ts';
import { type Demo, Stage } from '../game/stage.ts';
import { WORLD_COUNT } from '../game/worlds.ts';
import { editionOf, newCode, type Note, pairOf, readNote, spellOf, turnOf } from '../lib/duel.ts';
import { createImaginer, fit } from '../lib/imagine.ts';
import { acting, advance, menu, open, play } from '../lib/match.ts';
import { asGuard, botPick, RULES } from '../lib/rules.ts';
import type { Line } from '../lib/online.ts';
import type { Side, Spell, World } from '../lib/types.ts';
import Loadout, { FRESH, type Setup } from './Loadout.tsx';
import Sheet from './Sheet.tsx';

type Caption = Parameters<Stage['onCaption']>[0];

const SAVED = 'imaginary-craft';
const MUTED = 'imaginary-craft-muted';
const STILL = 'imaginary-craft-still';
/** Seconds each player may stop an online match in total, so nobody can keep the other one waiting for ever. */
const PAUSES = 60;

/** An online match: which side is mine, and what both players agreed on. */
type Duel = { side: Side; looks: [number, number]; arena: number };
/** What the window over the game says while there is no opponent, or no longer one. */
type News = { title: string; text?: string; code?: string; busy?: boolean };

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
  const [duel, setDuel] = useState<Duel | null>(null);
  const [news, setNews] = useState<News | null>(null);
  const [held, setHeld] = useState({ me: false, them: false });
  const [again, setAgain] = useState({ me: false, them: false });
  const bot = !duel && setup.mode === 'bot';
  const { looks, arena } = duel ?? setup;
  const [gone, setGone] = useState(false); // the opponent left after the last blow
  const paused = held.me || held.them || (!!news && match.phase !== 'menu');
  const [typed, setTyped] = useState('');
  const [chosen, setChosen] = useState(-1);
  const [botIdea, setBotIdea] = useState<Spell | null>(null);
  const [caption, setCaption] = useState<Caption>(null);
  const [error, setError] = useState('');
  const line = useRef<Line | null>(null);
  const seeking = useRef<AbortController | null>(null);
  const early = useRef(new Map<number, string | null>()); // words from the other side, by turn
  const [arrived, setArrived] = useState(0);
  const spent = useRef({ me: 0, them: 0 }); // seconds of pause used up online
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

  /* vibration; null where the device cannot do it */
  const [shaking, setShaking] = useState<boolean | null>(null);
  const shakes = useRef(false);
  useEffect(() => {
    if (!canBuzz()) return;
    let on = true;
    try { on = localStorage.getItem(STILL) !== '1'; } catch { /* starts with vibration on */ }
    setShaking(on);
  }, []);
  useEffect(() => { shakes.current = !!shaking; }, [shaking]);
  const toggleShaking = () => {
    setShaking(!shaking);
    buzz(shaking ? [0] : BUZZ.on);
    try { localStorage.setItem(STILL, shaking ? '1' : '0'); } catch { /* private window */ }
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
  const theirTurn = botTurn || (!!duel && side !== null && side !== duel.side);
  const power = side === null ? 0 : match.power[side];

  /* An empty box offers the loadout; typing offers the idea itself, then close library names. */
  const found = useMemo(() => {
    if (side === null || theirTurn) return [];
    const list = typed.trim() ? options(typed) : setup.moves[side].map(imagine).filter((s) => s !== null);
    return list.map((full) => ({ full, spell: fit(match.phase === 'defend' ? asGuard(full) : full, power) }));
  }, [options, imagine, typed, side, theirTurn, power, match.phase, setup.moves]);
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
        stage.current.onBuzz = (pattern) => { if (shakes.current) buzz(pattern); };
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
  useEffect(() => {
    if (stage.current) stage.current.paused = paused;
    sound.paused = paused;
    if (paused && shakes.current) buzz([0]);
  }, [paused, match, sound]);

  /* the loadout is remembered on this device */
  useEffect(() => {
    try {
      const old = JSON.parse(localStorage.getItem(SAVED) ?? 'null') as (Omit<Setup, 'mode'> & { mode?: Setup['mode']; bot?: boolean }) | null;
      if (old?.looks?.length === 2 && old.moves?.every((m) => m.length === 3)) setSetup({ ...FRESH, mode: old.bot ? 'bot' : 'duo', ...old });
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

  /** My own cast. Online, the words go to the other side first, and both make the spell from the same words. */
  const submit = (spell: Spell | null) => {
    if (paused) return;
    if (!duel) return cast(spell);
    const said = spell && (spell.said ?? spell.concept.name);
    line.current?.send({ t: 'cast', turn: turnOf(match), said } satisfies Note);
    cast(spellOf(imagine, said, match, power));
  };

  /* The clock. It stops during a pause, and while the tab is hidden unless somebody elsewhere is waiting. When it runs out, whatever is chosen gets cast. */
  const now = useRef({ paused, online: false, end: () => {} });
  useEffect(() => {
    now.current = {
      paused, online: !!duel,
      end: () => (botTurn ? cast(botIdea) : submit(pick)),
    };
  });
  const remote = !!duel && theirTurn;
  const lose = useRef<(why: string) => void>(() => {});
  useEffect(() => {
    if (side === null) return;
    const limit = match.phase === 'attack' ? RULES.attackSeconds : RULES.defendSeconds;
    let left = limit;
    let last = performance.now();
    const tick = () => {
      const time = performance.now(), { paused, online, end } = now.current;
      if (!paused && (online || !document.hidden)) left -= online ? (time - last) / 1000 : Math.min(1, (time - last) / 1000);
      last = time;
      if (stage.current) stage.current.timeLeft = Math.max(0, left / limit);
      if (seconds.current) seconds.current.textContent = String(Math.max(0, Math.ceil(left)));
      /* the other side has a clock of its own; its words may take a while to get here */
      if (left <= (remote ? -30 : 0)) {
        clearInterval(timer);
        if (remote) lose.current('Your opponent stopped answering.');
        else end();
      }
    };
    const timer = setInterval(tick, 100);
    tick();
    input.current?.focus();
    return () => clearInterval(timer);
  }, [side, match.phase, match.round, remote]);
  /* after a pause the typing goes on */
  useEffect(() => { if (!paused) input.current?.focus(); }, [paused]);

  useEffect(() => {
    if (!botTurn || paused) return;
    const own = match.phase === 'attack' && Math.random() < 0.5 ? imagine(setup.moves[1][Math.floor(Math.random() * 3)]) : null;
    const idea = own ? fit(own, power) : botPick(library, power, match.phase === 'defend' ? match.attack!.concept : null);
    const think = setTimeout(() => setBotIdea(idea && match.phase === 'defend' ? asGuard(idea) : idea), 900);
    const act = setTimeout(() => cast(idea), 2900);
    return () => {
      clearTimeout(think);
      clearTimeout(act);
    };
  }, [botTurn, paused, match.phase, match.round, match.attack, library, power, cast, imagine, setup.moves]);

  const begin = () => {
    cast(null);
    setMatch(open(Math.random() < 0.5 ? 0 : 1));
  };

  /* ---- online ---- */
  const edition = useMemo(() => editionOf(world), [world]);
  const hangUp = useCallback(() => {
    seeking.current?.abort();
    seeking.current = null;
    line.current?.close();
    line.current = null;
  }, []);
  /** Starts a match both sides know about; also a second one. */
  const meet = (mine: Side, { first, looks, arena }: Extract<Note, { t: 'start' }>) => {
    early.current.clear();
    spent.current = { me: 0, them: 0 };
    setAgain({ me: false, them: false });
    setHeld({ me: false, them: false });
    setNews(null);
    setGone(false);
    setDuel({ side: mine, looks, arena });
    cast(null);
    setMatch(open(first));
  };
  const invite = (looks: [number, number], arena: number) => {
    const start = { t: 'start' as const, first: (Math.random() < 0.5 ? 0 : 1) as Side, looks, arena };
    line.current?.send(start);
    meet(0, start);
  };
  const quit = () => {
    hangUp();
    if (shakes.current) buzz([0]);
    setNews(null);
    setGone(false);
    setDuel(null);
    setHeld({ me: false, them: false });
    setTyped('');
    setMatch(menu);
  };
  const lost = (text: string) => {
    hangUp();
    setHeld({ me: false, them: false });
    if (duel && match.hp.some((hp) => hp <= 0)) return setGone(true); // decided already; let the winner enjoy it
    setNews({ title: 'Match ended', text });
  };
  const hear = (data: unknown) => {
    const note = readNote(data, LOOKS.length, WORLD_COUNT), mine = line.current?.side;
    if (!note || mine === undefined) return;
    if (note.t === 'hello' && mine === 0 && !duel) invite(pairOf(setup.looks[0], note.look, LOOKS.length), setup.arena);
    else if (note.t === 'start' && mine === 1 && (!duel || match.phase === 'over')) meet(1, note);
    else if (note.t === 'cast' && early.current.size < 4 && note.turn >= turnOf(match) && !early.current.has(note.turn)) {
      early.current.set(note.turn, note.said);
      setArrived((n) => n + 1);
    } else if (note.t === 'pause') setHeld((h) => ({ ...h, them: note.on && spent.current.them < PAUSES + 5 }));
    else if (note.t === 'again' && duel) setAgain((a) => ({ ...a, them: true }));
    else if (note.t === 'bye') lost('Your opponent left.');
  };
  const live = useRef({ hear, lost });
  useEffect(() => {
    live.current = { hear, lost };
    lose.current = lost;
  });
  useEffect(() => {
    addEventListener('pagehide', hangUp);
    return () => {
      removeEventListener('pagehide', hangUp);
      hangUp();
    };
  }, [hangUp]);

  /** With 'any' a stranger, with a code a friend's game, with neither a new code for a friend. */
  const seek = async (whom?: string) => {
    quit();
    const call = (seeking.current = new AbortController()), { signal } = call;
    const code = whom ? undefined : newCode();
    setNews({ title: whom === 'any' ? 'Finding a match' : whom ? 'Joining' : 'Your code', text: code ? 'Your friend picks Online, types this code and presses Join. After sending it, come back to this page.' : whom === 'any' ? 'Waiting for another player...' : 'Looking for your friend. Their page with the code has to stay open.', code, busy: true });
    /* the part that talks to other browsers is only loaded when somebody wants it */
    const online = await import('../lib/online.ts').catch(() => null);
    try {
      if (!online) throw new Error('offline');
      const found = await (whom === 'any' ? online.findAnyone(edition, signal) : whom ? online.join(edition, whom, signal) : online.host(edition, code!, signal));
      if (signal.aborted) return found.close();
      seeking.current = null; // the search is over; aborting it later would cut the connection before the goodbye
      line.current = found;
      found.onEnd = () => { if (line.current === found) live.current.lost('The connection to your opponent was lost.'); };
      found.onData = (data) => { if (line.current === found) live.current.hear(data); };
      if (found.side === 1) found.send({ t: 'hello', look: setup.looks[0], arena: setup.arena } satisfies Note);
    } catch (e) {
      if (!signal.aborted) setNews({ title: 'No match', text: online ? online.reasonOf(e) : 'Online play could not be loaded. Check your internet and try again.' });
    }
  };

  /* their words wait here until it is their turn in my film too */
  useEffect(() => {
    if (!remote || paused) return;
    const said = early.current.get(turnOf(match));
    if (said === undefined) return;
    early.current.delete(turnOf(match));
    cast(spellOf(imagine, said, match, power));
  }, [remote, paused, arrived, match, power, imagine, cast]);

  /* a second match starts when both want it */
  useEffect(() => {
    if (duel && again.me && again.them && line.current?.side === 0) invite(duel.looks, duel.arena);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [again]);

  /* ---- pause ---- */
  const playing = match.phase !== 'menu' && match.phase !== 'over' && !news;
  const hold = (on: boolean) => {
    if (on && (!playing || (duel && spent.current.me >= PAUSES))) return;
    setHeld((h) => ({ ...h, me: on }));
    if (duel) line.current?.send({ t: 'pause', on } satisfies Note);
  };
  const press = useRef(hold);
  useEffect(() => { press.current = hold; });
  useEffect(() => {
    if (!playing) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat) return;
      e.preventDefault();
      press.current(!held.me);
    };
    /* leaving the page stops a match at home; online the other player goes on */
    const away = () => { if (document.hidden && !duel) press.current(true); };
    addEventListener('keydown', key);
    document.addEventListener('visibilitychange', away);
    return () => {
      removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', away);
    };
  }, [playing, held.me, duel]);
  const [rest, setRest] = useState(PAUSES);
  useEffect(() => {
    if (!duel || !paused) return;
    setRest(Math.max(0, PAUSES - spent.current[held.me ? 'me' : 'them']));
    let last = performance.now();
    const timer = setInterval(() => {
      const time = performance.now(), by = (time - last) / 1000;
      last = time;
      if (held.me) spent.current.me += by;
      if (held.them) spent.current.them += by;
      setRest(Math.max(0, Math.ceil(PAUSES - spent.current[held.me ? 'me' : 'them'])));
      if (held.me && spent.current.me >= PAUSES) press.current(false);
      if (held.them && spent.current.them >= PAUSES + 5) setHeld((h) => ({ ...h, them: false }));
    }, 250);
    return () => clearInterval(timer);
  }, [duel, paused, held.me, held.them]);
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
      {playing && (
        <button className="sound stop" aria-label="Pause" title="Pause (Esc)" onClick={() => hold(true)}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M5.500 4h4.500v16H5.500zM14 4h4.500v16H14z" /></svg>
        </button>
      )}
      {shaking !== null && (
        <button className="sound shaking" aria-pressed={shaking} aria-label="Vibration" title={shaking ? 'Vibration on' : 'Vibration off'} onClick={toggleShaking}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 4h8v16H8zM11 17h2" />
            {shaking ? <path d="M4.500 8v8M1.500 10v4M19.500 8v8M22.500 10v4" /> : <path d="M3 3l18 18" />}
          </svg>
        </button>
      )}
      {match.phase === 'menu' && <a className="sound about" href="/credits">Credits</a>}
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
          <Loadout setup={setup} change={change} imagine={imagine} demo={setDemo} fight={setup.mode === 'online' ? () => seek('any') : begin} friend={seek} />
        ) : match.phase === 'over' ? (
          <div className="choices">
            <button
              className="go" disabled={again.me && !gone}
              onClick={() => {
                if (!duel) return begin();
                if (gone) return void seek('any');
                line.current?.send({ t: 'again' } satisfies Note);
                setAgain((a) => ({ ...a, me: true }));
              }}
            >{gone ? 'Find match' : again.me ? 'Waiting...' : again.them ? 'Accept rematch' : 'Again'}</button>
            <button className="go quiet" onClick={quit}>Loadout</button>
            {gone && <p className="left">Your opponent left.</p>}
          </div>
        ) : (
          <>
          {duel && (match.phase === 'intro' || theirTurn) && <p className="aside">{theirTurn ? 'Your opponent is thinking...' : `You are ${LOOKS[looks[duel.side]].name}, on the ${duel.side ? 'right' : 'left'}`}</p>}
          <form
            autoComplete="off"
            className={side === null || theirTurn ? 'idle' : ''}
            onSubmit={(e) => {
              e.preventDefault();
              if (pick) submit(pick);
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
                disabled={side === null || theirTurn || paused}
                placeholder={!duel && !bot && side !== null ? `${LOOKS[looks[side]].name} ${match.phase === 'defend' ? 'defends' : 'attacks'} with...` : match.phase === 'defend' ? 'defend with anything...' : 'attack with anything...'}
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
          </>
        )}
      </div>

      {news ? (
        <Sheet title={news.title} text={news.text} code={news.code} busy={news.busy}>
          {!news.busy && setup.mode === 'online' && <button className="go" onClick={() => seek('any')}>Find match</button>}
          <button className="go quiet" onClick={quit}>{news.busy ? 'Cancel' : 'Loadout'}</button>
        </Sheet>
      ) : paused && (
        <Sheet
          title={held.me ? 'Paused' : 'Your opponent paused'}
          text={duel ? `Goes on by itself in ${rest} s` : undefined}
        >
          {held.me && <button className="go" onClick={() => hold(false)}>Resume</button>}
          <button className="go quiet" onClick={quit}>{duel ? 'Leave match' : 'Loadout'}</button>
        </Sheet>
      )}
    </main>
  );
}
