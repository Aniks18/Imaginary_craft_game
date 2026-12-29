import { type DataConnection, Peer } from 'peerjs';
import type { Side } from './types.ts';

/**
 * Two browsers, connected directly. The free PeerJS service only introduces them to each other, by name:
 * whoever wants to play tries to take the name of the waiting seat. If it is free, they sit down and wait;
 * if it is taken, somebody is waiting there, and they call them.
 */
const SILENCE = 25_000; // after this long without a sign of life the other side is gone
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** A connection to the other player. The one who waited is on the left. */
export class Line {
  readonly side: Side;
  onEnd: () => void = () => {};
  private early: unknown[] = [];
  private listener: ((data: unknown) => void) | null = null;
  private heard = performance.now();
  private timer: ReturnType<typeof setInterval>;
  private open = true;

  constructor(private peer: Peer, private link: DataConnection, side: Side) {
    this.side = side;
    link.on('data', (data) => {
      this.heard = performance.now();
      if (this.listener) this.listener(data);
      else if (this.early.length < 20) this.early.push(data);
    });
    link.on('close', () => this.end());
    link.on('error', () => this.end());
    let last = performance.now();
    this.timer = setInterval(() => {
      const now = performance.now();
      if (now - last > 8000) this.heard = now; // this device itself was asleep; give the other side a fresh chance
      last = now;
      this.send({ t: 'ping' });
      if (now - this.heard > SILENCE) this.end();
    }, 2000);
  }

  set onData(listener: (data: unknown) => void) {
    this.listener = listener;
    for (const data of this.early.splice(0)) listener(data);
  }
  send(data: unknown) {
    if (this.open && this.link.open) void this.link.send(data);
  }
  private end() {
    if (!this.open) return;
    this.close();
    this.onEnd();
  }
  close() {
    if (!this.open) return;
    this.send({ t: 'bye' });
    this.open = false;
    clearInterval(this.timer);
    setTimeout(() => this.peer.destroy(), 300); // the goodbye still has to leave
  }
}

const kindOf = (e: unknown) => (e as { type?: string }).type ?? '';
/** Says what went wrong in words for a player. */
export const reasonOf = (e: unknown) =>
  kindOf(e) === 'browser-incompatible' ? 'This browser cannot play online.'
  : kindOf(e) === 'peer-unavailable' ? 'Nobody is waiting with this code. Check the letters, and refresh both pages.'
  : kindOf(e) === 'no-answer' ? 'The two devices could not reach each other. Try another network.'
  : 'Online play cannot be reached right now. Check your internet and try again.';

/** Registers under a name, or under any free one. */
function enter(name: string | null, signal: AbortSignal): Promise<Peer> {
  return new Promise((done, fail) => {
    const peer = name ? new Peer(name) : new Peer();
    const give = (e: unknown) => { clearTimeout(timer); peer.destroy(); fail(e); };
    const timer = setTimeout(() => give({ type: 'network' }), 12_000);
    peer.on('error', give);
    peer.on('open', () => { clearTimeout(timer); peer.off('error', give); peer.on('error', () => {}); done(peer); });
    signal.addEventListener('abort', () => give(signal.reason), { once: true });
  });
}

/** Waits for somebody to call; null when nobody did in time. */
function sit(peer: Peer, signal: AbortSignal, ms = Infinity): Promise<Line | null> {
  return new Promise((done, fail) => {
    let taken = false;
    const timer = ms < Infinity ? setTimeout(() => leave(null), ms) : undefined;
    const leave = (e: unknown) => {
      if (taken) return;
      taken = true;
      clearTimeout(timer);
      peer.destroy();
      if (e) fail(e); else done(null);
    };
    signal.addEventListener('abort', () => leave(signal.reason), { once: true });
    /* the seat can be lost while waiting: a phone that slept, a network that changed */
    peer.on('disconnected', () => { if (!taken) leave(ms < Infinity ? null : { type: 'network' }); });
    peer.on('connection', (link) => {
      link.on('open', () => {
        if (taken) return link.close();
        taken = true;
        clearTimeout(timer);
        done(new Line(peer, link, 0));
        peer.disconnect(); // frees the seat for the next two; the connection stays
      });
    });
  });
}

function call(peer: Peer, name: string, signal: AbortSignal): Promise<Line> {
  return new Promise((done, fail) => {
    const link = peer.connect(name, { reliable: true, serialization: 'json' });
    const give = (e: unknown) => { clearTimeout(timer); peer.destroy(); fail(e); };
    const timer = setTimeout(() => give({ type: 'no-answer' }), 12_000);
    peer.on('error', give);
    signal.addEventListener('abort', () => give(signal.reason), { once: true });
    link.on('open', () => { clearTimeout(timer); peer.off('error', give); done(new Line(peer, link, 1)); });
  });
}

/** Plays whoever else is looking. Two seats, so that one pair of devices that cannot reach each other does not block everybody. */
export async function findAnyone(edition: string, signal: AbortSignal): Promise<Line> {
  for (let seat = 0; ; ) {
    signal.throwIfAborted();
    const name = `duel-${edition}-seat${seat}`;
    try {
      const line = await sit(await enter(name, signal), signal, seat ? 9_000 : 60_000);
      if (line) return line;
      seat = 0;
    } catch (e) {
      if (signal.aborted || kindOf(e) !== 'unavailable-id') throw e;
      try {
        return await call(await enter(null, signal), name, signal);
      } catch (e2) {
        if (signal.aborted || !['peer-unavailable', 'no-answer'].includes(kindOf(e2))) throw e2;
        if (kindOf(e2) === 'no-answer') seat = seat ? 0 : 1;
      }
    }
    await wait(300 + Math.random() * 900);
  }
}
export const host = async (edition: string, code: string, signal: AbortSignal) => (await sit(await enter(`duel-${edition}-${code}`, signal), signal))!;
export const join = async (edition: string, code: string, signal: AbortSignal) => call(await enter(null, signal), `duel-${edition}-${code}`, signal);
