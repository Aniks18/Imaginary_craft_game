import type { Metadata } from 'next';
import { loadLibrary } from '../../lib/library.ts';

export const dynamic = 'force-static';
export const metadata: Metadata = { title: 'Credits' };

/** The licence of the Wikipedia texts asks for this page: the source, the authors, the licence and what was changed. */
export default function Credits() {
  const articles = loadLibrary().filter((c) => c.article && !c.hero);
  return (
    <div className="credits">
      <h2>Credits</h2>
      <p>
        Short descriptions of {articles.length} ideas come from the Wikipedia articles below, written by their contributors, and are used under{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. They were shortened, and side notes in brackets were removed.
      </p>
      <p>Words for everyday things come from emojilib and unicode-emoji-json, both under the MIT licence.</p>
      <p>All other texts, drawings and sounds were made for this game. Names of characters and their moves belong to their owners; this is a fan project.</p>
      <ul>
        {articles.map((c) => <li key={c.name}><a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(c.article.replaceAll(' ', '_'))}`}>{c.article}</a></li>)}
      </ul>
      <p><a href="/">Back to the game</a></p>
    </div>
  );
}
