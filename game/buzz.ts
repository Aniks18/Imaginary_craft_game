/** Vibration on phones: milliseconds on, off, on... A new pattern always replaces the one that is running. */
export type Pattern = number[];

/** Only phones and tablets: a computer accepts the call and does nothing. iPhones do not offer it to websites. */
export const canBuzz = () => typeof navigator.vibrate === 'function' && matchMedia('(pointer: coarse)').matches;
export const buzz = (pattern: Pattern) => { try { navigator.vibrate(pattern); } catch { /* the game goes on without it */ } };

export const BUZZ = { on: [70], launch: [35], god: [90, 50, 160], fall: [60], returned: [130] } satisfies Record<string, Pattern>;

/** Attack and guard press against each other; the weaker the guard, the denser the rumble. It runs until the blow replaces it. */
export const rumble = (blocked: number): Pattern => {
  const on = Math.round(38 - blocked * 0.2);
  return Array.from({ length: 60 }, (_, i) => (i % 2 ? 60 - on : on));
};
/** The blow: a knock when the guard held, longer the more it hurts, and an aftershock when it hurts a lot. */
export const knock = (damage: number): Pattern => {
  const main = Math.min(420, 45 + damage * 7);
  return damage >= 25 ? [main, 60, 90] : [main];
};
