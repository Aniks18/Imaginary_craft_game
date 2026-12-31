import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { loadLibrary } from '../../lib/library.ts';

export const dynamic = 'force-static';
export const metadata: Metadata = { title: 'Credits' };

/* the game may run inside another page (itch.io), so other websites open in their own tab */
const Out = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener">{children}</a>;

const NOTICES = readFileSync(join(process.cwd(), 'public/THIRD-PARTY-NOTICES.txt'), 'utf8').split(/\r?\n={80}\r?\n/);
/** The licence of one part, word for word as in the notices file. */
function Licence({ of }: { of: string }) {
  const text = NOTICES.find((n) => n.split(/\r?\n/, 1)[0] === of);
  if (!text) throw new Error(`no licence for ${of} in THIRD-PARTY-NOTICES.txt`);
  return <details><summary>Licence of {of}</summary><pre>{text.trim()}</pre></details>;
}

/** The licences ask for this page: the sources, the authors, the licences and what was changed. */
export default function Credits() {
  const articles = loadLibrary().filter((c) => c.article && !c.hero);
  return (
    <div className="credits">
      <h2>Credits</h2>
      <p><a href="/">Back to the game</a></p>

      <h3>Wikipedia</h3>
      <p>
        The descriptions and one-line summaries of {articles.length} ideas are adapted from the <a href="#articles">Wikipedia articles listed below</a>, written by their contributors, who are named in the history of each article. They are used under{' '}
        <Out href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</Out>.
      </p>
      <p>Changes: the descriptions were shortened to the opening sentences, some were cut off at a length limit, even in the middle of a sentence, and side notes in brackets were removed.</p>
      <p>The adapted texts are distributed under the same licence, <Out href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</Out>: you may share and change them if you name the source and keep the licence.</p>

      <h3>Words for everyday things</h3>
      <p>
        Adapted from <Out href="https://github.com/muan/emojilib">emojilib</Out>, Copyright (c) 2014 Mu-An Chiou, and{' '}
        <Out href="https://github.com/muan/unicode-emoji-json">unicode-emoji-json</Out>, Copyright (c) 2019 Mu-An Chiou, both under the MIT licence. The second one is built from emoji data of Unicode, Inc.
      </p>
      <Licence of="emojilib" />
      <Licence of="unicode-emoji-json" />
      <Licence of="Unicode emoji data" />

      <h3>Fonts</h3>
      <p>
        <Out href="https://github.com/quoteunquoteapps/CourierPrime">Courier Prime</Out>, Copyright 2015 The Courier Prime Project Authors, and{' '}
        <Out href="https://github.com/syakuzen/DelaGothic">Dela Gothic One</Out>, Copyright 2020 The Dela Gothic Project Authors, both under the SIL Open Font License 1.1.
      </p>
      <Licence of="Courier Prime" />
      <Licence of="Dela Gothic One" />

      <h3>Software</h3>
      <p>The game runs on React, Next.js, PeerJS and other open-source software. <Out href="/THIRD-PARTY-NOTICES.txt">All third-party notices and licences</Out></p>

      <h3>Everything else</h3>
      <p>All other texts, drawings and sounds were made for this game. Names of characters and their moves belong to their owners; this is a fan project.</p>

      <h3 id="articles">Wikipedia articles</h3>
      <ul>
        {articles.map((c) => <li key={c.name}><Out href={`https://en.wikipedia.org/wiki/${encodeURIComponent(c.article.replaceAll(' ', '_'))}`}>{c.article}</Out></li>)}
      </ul>
      <p><a href="/">Back to the game</a></p>
    </div>
  );
}
