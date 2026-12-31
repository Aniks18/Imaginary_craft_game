import { type DataConnection, Peer } from 'peerjs';
import { isSecret, newSecret, relay, type Wire } from './relay.ts';
import type { Side } from './types.ts';

/**
 * Two browsers, connected directly where their networks allow it and through a relay where not. The free PeerJS service
 * only introduces them to each other, by name: whoever wants to play tries to take the name of the waiting seat.
 * If it is free, they sit down and wait; if it is taken, somebody is waiting there, and they call them.
 *
 * The one who calls sends a secret along with the call and decides which way is used: the first that works.
 * The one who waits listens on both, and keeps the one on which the first words arrive.
 */
const SILENCE = 25_000; // after this long without a sign of life the other side is gone
const PATIENCE = 3000; // the direct way gets this long before the detour is tried as well
const REACH = 25_000; // neither way works
/* these only tell a browser its own public address; PeerJS's own list names relays that no longer exist */
const OPTIONS = { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] } };
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const canRelay = () => !!globalThis.crypto?.subtle; // not on plain http
const isPing = (data: unknown) => (data as { t?: string } | null)?.t === 'ping';

function direct(peer: Peer, link: DataConnection): Wire {
  const wire: Wire = { send: (data) => { if (link.open) void link.send(data); }, close: () => peer.destroy(), onData: () => {}, onEnd: () => {} };
  link.on('data', (data) => wire.onData(data));
  link.on('close', () => wire.onEnd());
  link.on('error', () => wire.onEnd());
  return wire;
}

/** A connection to the other player. The one who waited is on the left. */
export class Line {
  readonly side: Side;
  onEnd: () => void = () => {};
  private early: unknown[] = [];
  private listener: ((data: unknown) => void) | null = null;
  private heard = performance.now();
  private timer: ReturnType<typeof setInterval>;
  private open = true;

  constructor(private wire: Wire, side: Side, first?: unknown) {
    this.side = side;
    if (first) this.early.push(first);
    wire.onData = (data) => {
      this.heard = performance.now();
      if (this.listener) this.listener(data);
      else if (this.early.length < 20) this.early.push(data);
    };
    wire.onEnd = () => this.end();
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
    if (this.open) this.wire.send(data);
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
    setTimeout(() => this.wire.close(), 300); // the goodbye still has to leave
  }
}

const kindOf = (e: unknown) => (e as { type?: string }).type ?? '';
/** Says what went wrong in words for a player. */
export const reasonOf = (e: unknown) =>
  kindOf(e) === 'browser-incompatible' ? 'This browser cannot play online.'
  : kindOf(e) === 'peer-unavailable' ? 'Nobody is waiting with this code. Check the letters, keep both pages open, and refresh both if it still fails.'
  : kindOf(e) === 'no-answer' ? 'The two devices could not reach each other. Try another network.'
  : 'Online play cannot be reached right now. Check your internet and try again.';

/** Registers under a name, or under any free one. */
function enter(name: string | null, signal: AbortSignal): Promise<Peer> {
  return new Promise((done, fail) => {
    const peer = name ? new Peer(name, OPTIONS) : new Peer(OPTIONS);
    const give = (e: unknown) => { clearTimeout(timer); peer.destroy(); fail(e); };
    const timer = setTimeout(() => give({ type: 'network' }), 12_000);
    peer.on('error', give);
    peer.on('open', () => { clearTimeout(timer); peer.off('error', give); peer.on('error', () => {}); done(peer); });
    signal.addEventListener('abort', () => give(signal.reason), { once: true });
  });
}

/** Waits for somebody to call; null when nobody did in time. Without a time limit the seat is kept, whatever happens to the connection. */
function sit(peer: Peer, signal: AbortSignal, ms = Infinity): Promise<Line | null> {
  return new Promise((done, fail) => {
    let taken = false, callers = 0, tries = 0, hidden = 0;
    const keep = ms === Infinity, detours = new Set<Wire>();
    let timer = keep ? undefined : setTimeout(() => leave(null), ms);
    const settle = (but?: Wire) => {
      taken = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', look);
      for (const w of detours) if (w !== but) w.close();
    };
    const leave = (e: unknown) => {
      if (taken) return;
      settle();
      peer.destroy();
      if (e) fail(e); else done(null);
    };
    /** The first real words choose the way. */
    const hear = (wire: Wire, chosen: () => void) => {
      wire.onData = (data) => {
        if (taken) return;
        if (isPing(data)) return wire.send({ t: 'ping' }); // a knock on the detour: yes, somebody is here
        settle(wire);
        done(new Line(wire, 0, data));
        chosen();
      };
    };
    signal.addEventListener('abort', () => leave(signal.reason), { once: true });

    /* the seat can be lost while waiting: a phone drops it as soon as its owner opens another app to send the code */
    peer.on('open', () => { tries = 0; });
    peer.on('disconnected', () => {
      if (taken || (callers && !keep)) return;
      if (!keep) return leave(null);
      if (++tries > 30) return leave({ type: 'network' });
      setTimeout(() => { if (!taken && peer.disconnected && !peer.destroyed) peer.reconnect(); }, Math.min(5000, 400 * tries));
    });
    /* back from another app the connection may be dead without anybody having noticed; take the seat afresh */
    const look = () => {
      if (document.hidden) hidden = Date.now();
      else if (hidden && Date.now() - hidden > 4000 && !callers && !peer.disconnected) peer.disconnect();
    };
    if (keep) document.addEventListener('visibilitychange', look);

    peer.on('connection', (link) => {
      if (taken) return link.close();
      callers++;
      if (!keep) { clearTimeout(timer); timer = setTimeout(() => leave(null), REACH + 3000); }
      hear(direct(peer, link), () => peer.disconnect()); // frees the seat for the next two; the connection stays
      const secret = (link.metadata as { secret?: unknown } | undefined)?.secret;
      let detour: Wire | undefined;
      setTimeout(() => {
        if (taken || !isSecret(secret) || !canRelay() || detours.size > 4) return;
        detours.add(detour = relay(secret, 0));
        hear(detour, () => peer.destroy());
      }, PATIENCE);
      setTimeout(() => {
        callers--;
        if (taken) return;
        if (detour) { detour.close(); detours.delete(detour); }
      }, REACH + 2000);
    });
  });
}

function call(peer: Peer, name: string, signal: AbortSignal): Promise<Line> {
  return new Promise((done, fail) => {
    const secret = newSecret(), link = peer.connect(name, { reliable: true, serialization: 'json', metadata: { secret } });
    let over = false, detour: Wire | undefined, knock: ReturnType<typeof setInterval> | undefined;
    const settle = () => { over = true; clearTimeout(timer); clearTimeout(later); clearInterval(knock); };
    const give = (e: unknown) => {
      if (over) return;
      settle();
      detour?.close();
      peer.destroy();
      fail(e);
    };
    const timer = setTimeout(() => give({ type: 'no-answer' }), REACH);
    const later = setTimeout(() => {
      if (!canRelay()) return;
      const wire = detour = relay(secret, 1);
      knock = setInterval(() => wire.send({ t: 'ping' }), 700);
      wire.onData = () => {
        if (over) return;
        settle();
        done(new Line(wire, 1));
        peer.destroy();
      };
    }, PATIENCE);
    /* once the detour is being tried the introduction service is no longer needed */
    peer.on('error', (e) => { if (!detour || kindOf(e) === 'peer-unavailable') give(e); });
    signal.addEventListener('abort', () => give(signal.reason), { once: true });
    const wire = direct(peer, link);
    link.on('open', () => {
      if (over) return;
      settle();
      detour?.close();
      done(new Line(wire, 1));
    });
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
/** The code is on screen at once, so its owner may leave for another app before it is even registered; that is tried again too. */
export async function host(edition: string, code: string, signal: AbortSignal): Promise<Line> {
  for (let tries = 1; ; tries++) {
    try {
      return (await sit(await enter(`duel-${edition}-${code}`, signal), signal))!;
    } catch (e) {
      if (signal.aborted || kindOf(e) === 'browser-incompatible' || tries > 8) throw e;
    }
    await wait(1000);
    signal.throwIfAborted();
  }
}
/** The friend may be in another app right now, sending the code; so an empty seat is tried again for a while. */
export async function join(edition: string, code: string, signal: AbortSignal): Promise<Line> {
  for (const until = Date.now() + 40_000; ; ) {
    try {
      return await call(await enter(null, signal), `duel-${edition}-${code}`, signal);
    } catch (e) {
      if (signal.aborted || kindOf(e) !== 'peer-unavailable' || Date.now() > until) throw e;
    }
    await wait(1000);
    signal.throwIfAborted();
  }
}
