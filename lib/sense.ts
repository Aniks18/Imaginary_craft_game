import type { Concept, Effect, Element } from './types.ts';

/**
 * Common sense about ideas. An attack has a nature (what hits you), a defense has a means (how it stops things),
 * and each means is good or bad against some natures for a reason that can be said in a few words.
 * Nothing here lists pairs of ideas, so it also works for ideas nobody has thought of yet.
 */
type Nature =
  | 'blow' | 'blade' | 'shot' | 'mass' | 'quake' | 'beast' | 'swarm' | 'plant' | 'object'
  | 'light' | 'energy' | 'blast' | 'heat' | 'cold' | 'water' | 'wind' | 'bolt' | 'sound'
  | 'gravity' | 'poison' | 'mind' | 'time' | 'will' | 'space';
type Means =
  | 'wall' | 'shield' | 'field' | 'endless' | 'void' | 'vast' | 'mirror' | 'cage' | 'magnet' | 'healing' | 'shelter' | 'dodge' | 'haze' | 'parry' | 'push' | 'aura'
  | 'fire' | 'water' | 'ice' | 'wind' | 'bolt' | 'ground' | 'metal' | 'beast' | 'swarm' | 'plant' | 'sound' | 'mind' | 'time' | 'words' | 'object' | 'null';

const NATURE: Record<Effect, Nature[]> = {
  hole: ['gravity'], nova: ['blast', 'heat'], flame: ['heat'], volcano: ['heat', 'mass'], wave: ['water'], whirl: ['water'], ice: ['cold'], quake: ['quake'], meteor: ['mass'],
  twister: ['wind'], bolt: ['bolt'], blades: ['blade'], beam: ['light'], rings: ['sound'], swarm: ['swarm'], vines: ['plant'], dragon: ['beast', 'heat'], tentacles: ['beast'],
  bird: ['beast'], jaws: ['beast'], eye: ['mind'], clock: ['time'], mirror: ['blade', 'light'], smoke: ['poison'], wall: ['mass'], shield: ['blow'], cage: ['blow'],
  energy: ['energy'], spiral: ['energy'], spirit: ['energy', 'blast'], slash: ['blade'], rush: ['blow'], clones: ['blow'], domain: ['space'], seal: ['energy', 'space'], aura: ['will'],
  thing: ['object'], word: ['mind'],
};
const MEANS: Record<Effect, Means[]> = {
  hole: ['void'], nova: ['push', 'fire'], flame: ['fire'], volcano: ['fire', 'wall'], wave: ['water'], whirl: ['water'], ice: ['ice', 'wall'], quake: ['wall', 'ground'], meteor: ['wall'],
  twister: ['wind'], bolt: ['bolt'], blades: ['parry'], beam: ['push'], rings: ['sound'], swarm: ['swarm'], vines: ['plant'], dragon: ['beast', 'fire'], tentacles: ['beast'],
  bird: ['beast', 'wind'], jaws: ['beast'], eye: ['mind'], clock: ['time'], mirror: ['mirror'], smoke: ['haze'], wall: ['wall'], shield: ['shield'], cage: ['cage'],
  energy: ['push'], spiral: ['push'], spirit: ['push'], slash: ['parry'], rush: ['parry'], clones: ['dodge'], domain: ['field'], seal: ['field'], aura: ['aura'],
  thing: ['object'], word: ['words'],
};
/** What the element adds when the shape does not already say it: a fire sword cuts and burns. */
const ELEMENT_NATURE: Partial<Record<Element, Nature>> = {
  fire: 'heat', water: 'water', ice: 'cold', wind: 'wind', bolt: 'bolt', sound: 'sound', mind: 'mind', time: 'time', void: 'gravity', star: 'heat', light: 'light', beast: 'beast', earth: 'mass', life: 'plant', metal: 'mass',
};
const ELEMENT_MEANS: Partial<Record<Element, Means>> = {
  fire: 'fire', water: 'water', ice: 'ice', wind: 'wind', bolt: 'bolt', sound: 'sound', mind: 'mind', time: 'time', void: 'void', star: 'fire', beast: 'beast', earth: 'ground', life: 'plant', metal: 'metal',
};

/** Ideas that work differently from the way they look. */
const ODD: [RegExp, Nature[] | null, Means[] | null][] = [
  [/Faraday/, null, ['cage', 'cage']],
  [/Life Drain/, ['will', 'poison'], ['healing']],
  [/Absolute Cut/, ['space', 'blade'], ['parry']],
  [/Soul Steal/, ['will', 'mind'], ['mind']],
  [/^Curse$/, ['will', 'poison'], ['words', 'field']],
  [/Disintegration/, ['energy', 'space'], ['push']],
  [/Sword Rain/, ['blade', 'shot'], null],
  [/Binding Chains/, ['blow', 'will'], ['cage', 'parry']],
  [/Blood Magic/, ['blade', 'poison'], ['shield', 'healing']],
  [/Reality Warp/, ['space', 'mind'], ['endless']],
  [/Time Rewind/, null, ['time', 'healing']],
  [/Nullification/, ['will', 'energy'], ['null']],
  [/Holy Smite/, ['light', 'will'], ['field', 'push']],
  [/Berserk/, ['blow', 'beast'], ['aura']],
  [/^Trident/, ['blade', 'water'], ['parry', 'water']],
  [/Third Eye/, ['heat', 'will'], ['fire', 'mind']],
  [/Sudarshana/, ['blade', 'light'], ['parry', 'aura']],
  [/Weighing/, ['will', 'mind'], ['mind', 'words']],
  [/Gungnir/, ['blade', 'will'], null],
  [/Monkey King Staff/, ['blow', 'mass'], ['parry', 'shield']],
  [/Shadow Army/, ['swarm', 'blow'], ['shield', 'swarm']],
  [/^Magnet$/, ['gravity', 'blow'], ['magnet']],
  [/Electromagnetic pulse/, ['bolt', 'sound'], ['bolt']],
  [/Force field|Barrier Field|Magic Circle|Forbidden/, null, ['field']],
  [/Limitless/, ['space', 'mind'], ['endless']],
  [/Vacuum|Outer space|Silence/, null, ['void']],
  [/Galaxy|Universe|Pocket universe/, null, ['vast']],
  [/Wormhole/, ['space', 'gravity'], ['void', 'dodge']],
  [/Umbrella/, null, ['shelter']],
  [/Regeneration|Immune system/, null, ['healing']],
  [/Afterimage|Ultra Instinct/, ['blow'], ['dodge', 'aura']],
  [/Virus|Bacteria|Pandemic|Cordyceps|Fungus|Acid/, ['poison'], null],
  [/Bullet|Arrow|Longbow|Shuriken|Railgun|Cannon/, ['shot'], null],
  [/Missile|Dynamite|Explosion Magic|Fireball/, ['blast', 'heat'], null],
  [/Avalanche|Iceberg|Glacier|Hail/, ['cold', 'mass'], null],
  [/Dam$|Tank/, ['mass', 'blast'], ['wall', 'metal']],
  [/Darkness|Shadow$|Fog|Smoke|Invisibility|Black body/, ['mind'], ['haze']],
  [/Ghost|Demon|Death$|Vampire/, ['will', 'mind'], ['haze', 'beast']],
  [/Nebula|Desert/, ['heat', 'wind'], ['haze']],
  [/Robot|Golem|Titan|Giant Mecha|Rumbling|Elephant|Godzilla/, ['blow', 'mass'], null],
  [/Phoenix/, ['beast', 'heat'], ['fire', 'healing']],
  [/Thunderbird|Electric eel/, ['bolt', 'beast'], null],
  [/Psychokinesis/, ['mass', 'mind'], ['field', 'mind']],
  [/Chidori|Thunder Breathing/, ['bolt', 'blade'], null],
  [/Rasenshuriken/, ['blade', 'wind'], null],
  [/Hollow Purple/, ['gravity', 'energy'], ['void']],
  [/Malevolent|Reality Marble/, ['blade', 'space'], ['parry', 'field']],
  [/The World/, ['time', 'blade'], ['time', 'dodge']],
  [/Sharingan/, ['mind'], ['mind', 'dodge']],
  [/Armoured Spirit/, ['blow', 'will'], ['shield', 'aura']],
  [/Super Saiyan|Cursed Energy/, ['blow', 'energy'], ['aura']],
  [/Almighty Push/, ['gravity', 'blast'], ['push', 'field']],
  [/Tsukuyomi/, ['mind', 'space'], ['mind']],
  [/Eight Gates|Red Hawk|Gear Fifth/, ['blow', 'heat'], null],
  [/Death Note/, ['will', 'time'], ['words', 'mind']],
  [/Deduction/, ['mind'], ['mind', 'dodge']],
  [/Heat Vision/, ['heat', 'light'], null],
  [/Lightsaber/, ['blade', 'heat'], ['parry', 'push']],
  [/Infinity Gauntlet/, ['space', 'time'], ['vast', 'time']],
  [/Spin Dash|Hulk Smash/, ['blow'], null],
  [/Mjolnir/, ['bolt', 'mass'], ['parry', 'bolt']],
  [/Repulsor/, ['energy', 'light'], null],
  [/Star Platinum/, ['blow', 'time'], ['parry', 'dodge']],
  [/Planetary Devastation/, ['mass', 'gravity'], null],
];
/** These hit so hard that even a perfect answer lets a lot through. */
const CRUSHING = /Serious Punch|Hollow Purple|Big Bang|Rumbling|Spirit Bomb|Eight Gates|Gear Fifth|Infinity Gauntlet|Absolute Cut|Disintegration/;
/** These give part of what they take to their caster. */
const DRAINING = /Life Drain|Soul Steal|^Vampire$/;

type Rule = [power: 2 | 1 | -1 | -2, natures: string, why: string];
const SENSE: Record<Means, Rule[]> = {
  wall: [[2, 'blade shot beast swarm', 'too thick to get through'], [1, 'wind water', 'it stands firm in the stream'], [1, 'light heat plant object', 'it stops at the wall'], [-1, 'blow blast mass energy', 'walls crack under that force'], [-2, 'quake', 'the ground under it splits'], [-1, 'gravity', 'gravity pulls the wall down too'], [-1, 'sound poison', 'it slips around the wall'], [-2, 'mind will time space', 'no wall can hold that out']],
  shield: [[2, 'blade shot', 'the shield turns it aside'], [1, 'blow beast object heat light plant', 'the shield takes the hit'], [-1, 'mass blast quake water wind energy', 'too big to hold off with a shield'], [-1, 'swarm poison cold sound', 'it gets around the edge'], [-2, 'gravity mind time will space', 'a shield does nothing against that']],
  field: [[1, 'blow blade shot mass beast swarm plant object water wind heat cold light energy blast bolt poison', 'the barrier keeps it out'], [-1, 'sound quake gravity', 'it shakes the barrier from below'], [-1, 'mind time will', 'barriers do not stop that'], [1, 'space', 'one world pushes back another']],
  endless: [[2, 'blow blade shot mass beast swarm plant object water wind heat cold light energy blast bolt poison sound', 'it slows down and never arrives'], [-1, 'mind will quake', 'that needs no distance'], [-2, 'space gravity time', 'it bends the same space']],
  void: [[2, 'gravity', 'nothing there to pull on'], [2, 'sound', 'nothing left to hear'], [2, 'heat', 'no air, no fire'], [1, 'light energy bolt water wind blast poison cold', 'the emptiness swallows it'], [-1, 'blow blade shot mass beast object quake', 'emptiness stops nothing solid'], [-1, 'mind time will space', 'there is nothing to hold it']],
  vast: [[2, 'gravity mass quake', 'far bigger than that'], [1, 'blow blade shot beast swarm plant object light energy blast heat cold water wind bolt sound poison', 'lost among the stars'], [-1, 'mind time will space', 'size does not matter there']],
  mirror: [[2, 'light', 'the mirror sends it back'], [1, 'energy', 'part of the beam bounces back'], [2, 'mind', 'it stares into its own eyes'], [-2, 'blow blade shot mass blast quake', 'glass breaks'], [-1, 'sound beast object cold bolt', 'the glass cracks'], [-1, 'heat water wind gravity poison swarm time will space plant', 'a mirror only returns light']],
  cage: [[2, 'bolt', 'the charge runs around the cage'], [1, 'beast blow object', 'locked out by the bars'], [-1, 'shot blade swarm heat water wind poison sound light cold plant energy', 'it slips between the bars'], [-2, 'mind gravity time quake blast mass space', 'bars do not stop that']],
  magnet: [[2, 'blade shot', 'the magnet catches the metal'], [1, 'bolt', 'the field bends the current'], [-1, 'beast blow mass heat water wind sound plant swarm mind light cold poison time will gravity', 'nothing there for a magnet to hold']],
  healing: [[2, 'poison', 'the body fights it off'], [1, 'blade shot swarm beast blow plant', 'the wounds close again'], [-2, 'blast heat gravity', 'too much at once to heal'], [-1, 'mass energy cold bolt space quake', 'hurts faster than it heals'], [-1, 'mind will time', 'that leaves no wound to close']],
  shelter: [[2, 'water', 'made for rain'], [1, 'light cold', 'some shade is better than none'], [-1, 'heat', 'it catches fire'], [-2, 'wind blast mass quake gravity', 'it folds inside out'], [-1, 'blow blade shot beast bolt energy sound mind time will space swarm', 'it is only an umbrella']],
  dodge: [[2, 'blow blade shot', 'it hits only thin air'], [1, 'beast light energy mass mind object bolt', 'it aims at the wrong one'], [-1, 'swarm will time', 'it finds the real one'], [-1, 'blast quake water wind sound heat cold poison gravity plant', 'it hits everywhere at once'], [-2, 'space', 'inside it every hit is certain']],
  haze: [[1, 'blow blade shot beast mind object', 'it cannot see its target'], [1, 'light', 'light fades in the haze'], [-2, 'wind', 'blown away'], [-1, 'sound blast heat swarm quake gravity mass water poison will energy', 'it needs no eyes to hit']],
  parry: [[2, 'plant', 'cut to pieces'], [1, 'blade blow beast shot object', 'strike meets strike'], [1, 'mass', 'split in two'], [-1, 'swarm', 'too many to hit'], [-1, 'energy blast', 'that cannot be parried'], [-2, 'heat water wind sound light gravity poison mind bolt quake cold time space will', 'you cannot hit what has no body']],
  push: [[1, 'energy light blast heat cold', 'force against force'], [1, 'mass beast swarm blow shot object water plant', 'burnt up on the way'], [-1, 'blade', 'cuts right through the beam'], [-2, 'gravity', 'it swallows the light'], [-1, 'mind time space sound quake', 'a beam cannot push that back']],
  aura: [[2, 'will mind', 'the stronger will wins'], [1, 'blow blade shot beast swarm energy sound poison object', 'it burns off in the aura'], [-1, 'mass blast quake gravity water time space', 'willpower does not move that'], [-1, 'cold heat bolt', 'it reaches the skin']],
  fire: [[2, 'cold', 'ice melts'], [2, 'plant swarm', 'it burns up'], [1, 'beast poison', 'fire keeps it away'], [-2, 'water', 'water puts the fire out'], [-1, 'wind', 'wind feeds the flames'], [-1, 'mass blade shot blow blast energy quake object', 'it flies through the flames'], [-1, 'light sound gravity mind time will space', 'nothing there to burn']],
  water: [[2, 'heat', 'water puts it out'], [1, 'blast blow shot swarm poison plant object', 'the water slows it'], [-2, 'bolt', 'water carries the current'], [-2, 'cold', 'the water freezes solid'], [-1, 'sound', 'sound runs faster in water'], [-1, 'mass quake gravity mind time will space', 'water simply parts']],
  ice: [[2, 'water', 'frozen on the way'], [1, 'beast swarm plant poison wind', 'frozen stiff'], [-2, 'heat', 'the ice melts'], [-1, 'blow blast mass quake sound energy', 'the ice cracks'], [-1, 'mind time will gravity space', 'cold does not stop that']],
  wind: [[2, 'poison swarm', 'blown away'], [1, 'shot cold sound plant object water', 'blown off course'], [-1, 'heat', 'wind feeds the flames'], [-2, 'mass', 'too heavy to blow away'], [-1, 'blow blade beast blast quake energy light bolt gravity mind time will space', 'wind cannot hold it']],
  bolt: [[2, 'water', 'the current runs back through it'], [1, 'beast swarm blade shot blow', 'shocked on contact'], [-1, 'mass quake plant', 'grounded, no charge left'], [-1, 'gravity mind time will light sound wind space', 'nothing there to shock']],
  ground: [[2, 'bolt', 'the ground soaks up the charge'], [1, 'heat', 'earth does not burn'], [-1, 'water plant', 'it washes and roots through soil']],
  metal: [[1, 'blade shot beast blow', 'metal is harder'], [-2, 'bolt', 'metal carries the current'], [-1, 'heat sound', 'metal glows and rings'], [-1, 'gravity', 'the heavier it is, the harder it falls']],
  beast: [[2, 'plant', 'eaten'], [1, 'beast blow object swarm', 'claws against it'], [-1, 'heat bolt cold', 'the animal feels it too'], [-1, 'sound mind poison', 'the animal panics'], [-1, 'gravity blast mass quake energy blade shot time space', 'flesh is not a wall']],
  swarm: [[1, 'beast blow blade shot plant mind object', 'too many to hit them all'], [-2, 'heat wind', 'the whole swarm is gone at once'], [-1, 'cold water blast sound poison bolt gravity energy light quake', 'too small to resist']],
  plant: [[2, 'quake', 'roots hold the ground together'], [2, 'light', 'leaves feed on light'], [1, 'water wind poison', 'it drinks and breathes that'], [1, 'blow beast object', 'caught in the branches'], [-2, 'heat', 'wood burns'], [-1, 'blade cold swarm blast energy bolt', 'wood splits and withers'], [-1, 'gravity mind time will space', 'plants cannot stop that']],
  sound: [[2, 'mind', 'the noise breaks the trance'], [1, 'cold beast swarm sound', 'shaken apart'], [-1, 'light energy heat mass shot blast gravity blade water', 'noise does not stop that'], [-1, 'wind space', 'the sound is carried off']],
  mind: [[2, 'mind beast', 'its will is turned around'], [1, 'blow blade will object', 'it strikes at an illusion'], [-1, 'swarm mass heat water cold bolt blast gravity quake light energy wind shot poison plant', 'that has no mind to fool'], [-1, 'sound', 'the noise breaks the trance']],
  time: [[2, 'time', 'clock against clock'], [1, 'blow blade shot mass bolt blast energy beast object heat water', 'stopped in its tracks'], [-2, 'gravity space', 'gravity bends time itself'], [-1, 'mind will', 'thoughts do not wait']],
  words: [[1, 'mind will', 'a good answer'], [-1, 'blow blade shot mass blast heat beast quake gravity energy bolt', 'words do not stop that']],
  null: [[2, 'will mind energy time', 'the magic simply ends'], [1, 'space light bolt poison gravity', 'only half of it was real'], [1, 'heat cold blast wind sound', 'its power fades on the way'], [-1, 'blow blade shot mass beast swarm plant object water quake', 'that is no magic, that is weight']],
  object: [[1, 'blow blade shot beast swarm light object', 'something is in the way'], [-1, 'blast quake gravity mass energy heat', 'it is swept aside with everything else'], [-1, 'mind time will space sound', 'things cannot stop that']],
};
const TABLE = Object.fromEntries(Object.entries(SENSE).map(([means, rules]) => [means, new Map(rules.flatMap(([power, natures, why]) => natures.split(' ').map((n) => [n, { power, why }])))])) as Record<Means, Map<string, { power: number; why: string }>>;

/** An idea made up on the spot keeps the oddities of the thing it is built on. */
const known = (c: Concept) => c.base || c.name;
const with2 = <T>(list: T[], extra: T | undefined) => (extra && !list.includes(extra) ? [...list, extra] : list).slice(0, 2);
const SOFT = new Set<Element>(['fire', 'water', 'ice', 'life', 'beast']);
/** Pictures of food and people count as life and mind, but are neither plants nor thoughts. */
const extra = <T>(c: Concept, from: Partial<Record<Element, T>>) => (c.effect === 'thing' && ['life', 'mind'].includes(c.element) ? undefined : from[c.element]);
export function natureOf(c: Concept): Nature[] {
  const odd = ODD.find(([test, nature]) => nature && test.test(known(c)))?.[1];
  return with2(odd ?? NATURE[c.effect], extra(c, ELEMENT_NATURE));
}
export function meansOf(c: Concept): Means[] {
  const odd = ODD.find(([test, , means]) => means && test.test(known(c)))?.[2];
  if (odd) return odd[0] === 'healing' ? odd : with2(odd, ELEMENT_MEANS[c.element]);
  const more = extra(c, ELEMENT_MEANS);
  /* what a wall, a shield or a creature is made of matters more than its shape: an ice wall melts */
  return more && ['wall', 'shield', 'thing'].includes(c.effect) && SOFT.has(c.element) ? with2([more], MEANS[c.effect][0]) : with2(MEANS[c.effect], more);
}
export const draining = (c: Concept) => DRAINING.test(known(c));
export const crushing = (c: Concept) => CRUSHING.test(known(c)) && c.cost >= 8;

/** From -2 (hopeless) to 2 (the perfect answer), and the reason that weighed most. */
export function sense(attack: Concept, defense: Concept): { score: number; why: string } {
  let score = 0;
  const parts: { v: number; why: string }[] = [];
  natureOf(attack).forEach((n, i) => meansOf(defense).forEach((m, k) => {
    const rule = TABLE[m].get(n);
    if (!rule) return;
    const v = rule.power * (i ? 0.4 : 1) * (k ? 0.5 : 1);
    score += v;
    parts.push({ v, why: rule.why });
  }));
  score = Math.max(-2, Math.min(2, score));
  const best = parts.filter((p) => p.v * score > 0).sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0];
  return { score, why: best?.why ?? '' };
}
