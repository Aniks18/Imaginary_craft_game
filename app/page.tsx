import Game from '../components/Game.tsx';
import { loadWorld } from '../lib/library.ts';

/** Built once: the library is read from the TOON files in data/ and shipped inside the page. */
export const dynamic = 'force-static';

export default function Page() {
  return <Game world={loadWorld()} />;
}
