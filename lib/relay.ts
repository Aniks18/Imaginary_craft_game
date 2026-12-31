/**
 * The detour for two browsers that cannot reach each other directly, as is common between mobile and home networks.
 * Both keep a connection to public message brokers (MQTT over secure WebSockets) and pass their few words through them.
 * The words are encrypted with a secret that only the two browsers know, so a broker sees that something is sent, not what.
 */
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt']; // both at once: one may be down

/** A way to the other browser, direct or by detour. */
export interface Wire {
  send(data: unknown): void;
  close(): void;
  onData: (data: unknown) => void;
  onEnd: () => void;
}

/* ---- the little of MQTT 3.1.1 that is needed ---- */
const bytes = (text: string) => new TextEncoder().encode(text);
const named = (text: string) => { const b = bytes(text); return [b.length >> 8, b.length & 255, ...b]; };
export function packet(head: number, body: ArrayLike<number>): Uint8Array<ArrayBuffer> {
  const size: number[] = [];
  let n = body.length;
  do { size.push((n & 127) | (n > 127 ? 128 : 0)); n >>= 7; } while (n);
  const all = new Uint8Array(1 + size.length + body.length);
  all.set([head, ...size]);
  all.set(body, 1 + size.length);
  return all;
}
const hello = (name: string) => packet(0x10, [...named('MQTT'), 4, 2, 0, 60, ...named(name)]);
const subscribe = (topic: string) => packet(0x82, [0, 1, ...named(topic), 0]);
export const publish = (topic: string, load: Uint8Array) => packet(0x30, [...named(topic), ...load]);

/** Cuts a stream of bytes into packets; a message may hold half a packet or several. */
export function reader(take: (head: number, body: Uint8Array<ArrayBuffer>) => void) {
  let rest = new Uint8Array(0);
  return (more: Uint8Array) => {
    const all = new Uint8Array(rest.length + more.length);
    all.set(rest);
    all.set(more, rest.length);
    rest = all;
    for (;;) {
      let size = 0, at = 1, shift = 0, b = 128;
      while (b & 128) {
        if (at >= rest.length || at > 4) return;
        b = rest[at++];
        size |= (b & 127) << shift;
        shift += 7;
      }
      if (rest.length < at + size) return;
      const head = rest[0], body = rest.slice(at, at + size);
      rest = rest.slice(at + size);
      take(head, body);
    }
  };
}

/* ---- nothing lost, nothing twice, everything in order ---- */
/** `a` is the number of the message wanted next; everything before it has arrived. */
type Parcel = { a: number; n?: number; d?: unknown };
export function order(post: (p: Parcel) => void, give: (data: unknown) => void) {
  let next = 0, want = 0, unsure: { n: number; d: unknown }[] = [];
  const early = new Map<number, unknown>();
  return {
    send(d: unknown) {
      const one = { n: next++, d };
      unsure.push(one);
      post({ ...one, a: want });
    },
    /** A sign of life, which also repeats whatever may not have arrived. */
    beat() {
      post({ a: want });
      for (const one of unsure) post({ ...one, a: want });
    },
    take(p: Parcel) {
      if (!Number.isInteger(p?.a)) return;
      unsure = unsure.filter((one) => one.n >= p.a);
      if (p.n === undefined) return give({ t: 'ping' });
      if (Number.isInteger(p.n) && p.n >= want && p.n < want + 50) early.set(p.n, p.d);
      while (early.has(want)) {
        const d = early.get(want);
        early.delete(want++);
        give(d);
      }
    },
  };
}

/* ---- the detour itself ---- */
const hex = (b: Uint8Array) => Array.from(b, (v) => v.toString(16).padStart(2, '0')).join('');
/** Names the meeting place (first half) and locks the messages (second half). */
export const newSecret = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export const isSecret = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);

export function relay(secret: string, side: 0 | 1): Wire {
  const topic = (to: number) => `imaginary-craft/${secret.slice(0, 32)}/${to}`;
  const raw = Uint8Array.from(secret.slice(32).match(/../g)!, (v) => parseInt(v, 16));
  const key = crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const ready = new Set<WebSocket>(), all = new Set<WebSocket>();
  let closed = false;

  const post = async (p: Parcel) => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const locked = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: Uint8Array.of(side) }, await key, bytes(JSON.stringify(p))));
    const load = new Uint8Array(12 + locked.length);
    load.set(iv);
    load.set(locked, 12);
    for (const ws of ready) if (ws.readyState === 1) ws.send(publish(topic(1 - side), load));
  };
  const wire: Wire = {
    send: (data) => ((data as { t?: string }).t === 'ping' ? line.beat() : line.send(data)),
    close() {
      closed = true;
      for (const ws of all) ws.close();
    },
    onData: () => {},
    onEnd: () => {},
  };
  const line = order((p) => void post(p).catch(() => {}), (data) => { if (!closed) wire.onData(data); });

  const arrive = async (body: Uint8Array<ArrayBuffer>) => {
    const load = body.subarray(2 + ((body[0] << 8) | body[1]));
    try {
      const open = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: load.slice(0, 12), additionalData: Uint8Array.of(1 - side) }, await key, load.slice(12));
      line.take(JSON.parse(new TextDecoder().decode(open)));
    } catch { /* not from the other player */ }
  };
  const dial = (url: string) => {
    if (closed) return;
    const ws = new WebSocket(url, 'mqtt');
    all.add(ws);
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => ws.send(hello('ic' + newSecret().slice(0, 18)));
    const read = reader((head, body) => {
      if (head >> 4 === 2 && body[1] === 0) ws.send(subscribe(topic(side)));
      else if (head >> 4 === 9) ready.add(ws);
      else if (head >> 4 === 3) void arrive(body);
    });
    ws.onmessage = (e) => read(new Uint8Array(e.data as ArrayBuffer));
    ws.onclose = () => {
      ready.delete(ws);
      all.delete(ws);
      setTimeout(() => dial(url), 2000);
    };
  };
  BROKERS.forEach(dial);
  return wire;
}
