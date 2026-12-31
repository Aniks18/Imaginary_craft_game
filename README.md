# Imaginary Craft

Imagine your way to victory.

A turn-based duel for two players on one device, against the computer, or online. Type anything you can imagine to attack, and anything else to defend: `black hole`, `goku`, `shiva`, `giant angry banana`. The game compares the two ideas and decides how much gets through.

Everything is drawn and every sound is made in code while you play. There are no image or sound files to load, no database and no server of its own.

## Run it

Needs Node.js 24.

```sh
npm install
npm run dev        # http://localhost:3000
npm test           # rules, library and animation timing
npm run typecheck
npm run build      # the finished site
```

## Deploy it

Import the repository on [Vercel](https://vercel.com/new). It recognises Next.js by itself; no settings and no environment variables are needed. The whole game is built into static pages.

## Vibration

Phones vibrate when attacks launch, collide and land; the button next to the sound button turns it off. It only appears where it can work: Android browsers have it, iPhone browsers do not offer vibration to websites.

## Online play

Two browsers connect directly to each other over WebRTC. Where their networks do not allow that, common between mobile and home internet, the words travel encrypted through two free public message brokers ([EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker) and [HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/)) instead. The free public [PeerJS](https://peerjs.com) service only introduces them: quick match uses a shared waiting seat, a friend's game a five-letter code. Only the typed words are sent; both browsers work out the same result from them. Players with different versions of the library never meet, so nobody has to worry about an old open tab.

Things to know: the other player's browser learns your IP address, as with any direct connection; strangers see the words you cast; and the free services behind online play come without any guarantee.

## Where things are

| Folder | What it holds |
| --- | --- |
| `data/` | All ideas, characters and gods as [TOON](https://github.com/toon-format/toon) files. Add one line to add one. |
| `lib/` | Rules, turning typed words into spells, search, online play |
| `game/` | Drawing, animation and sound |
| `components/`, `app/` | Page, menu and controls |
| `scripts/` | `npm run library` rebuilds `data/library.toon` from `data/concepts.txt` |

## Credits

Words in `data/things.toon` come from [emojilib](https://github.com/muan/emojilib) and [unicode-emoji-json](https://github.com/muan/unicode-emoji-json), both MIT. Some descriptions in `data/library.toon` are shortened from Wikipedia and are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The page `/credits` lists every article. Names of characters and their moves belong to their owners; this is a fan project.
