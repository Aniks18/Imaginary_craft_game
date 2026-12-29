# Imaginary Craft

Imagine your way to victory.

A turn-based duel for two players on one screen, or against the computer. Type anything you can imagine to attack, and anything else to defend: `black hole`, `goku`, `shiva`, `giant angry banana`. The game compares the two ideas and decides how much gets through.

Everything is drawn and every sound is made in code while you play. There are no images, no sound files, no database and no server.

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

## Where things are

| Folder | What it holds |
| --- | --- |
| `data/` | All ideas, characters and gods as [TOON](https://github.com/toon-format/toon) files. Add one line to add one. |
| `lib/` | Rules, turning typed words into spells, search |
| `game/` | Drawing, animation and sound |
| `components/`, `app/` | Page, menu and controls |
| `scripts/` | `npm run library` rebuilds `data/library.toon` from `data/concepts.txt` |

## Credits

Words in `data/things.toon` come from [emojilib](https://github.com/muan/emojilib) and [unicode-emoji-json](https://github.com/muan/unicode-emoji-json), both MIT. Some descriptions in `data/library.toon` are shortened from Wikipedia and are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The page `/credits` lists every article. Names of characters and their moves belong to their owners; this is a fan project.
