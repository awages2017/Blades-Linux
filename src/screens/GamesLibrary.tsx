import { useEffect, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { useInputLayer } from '../input/layers';
import { focusFirst, navigate } from '../nav/spatial';
import { MOCK_GAMES } from '../mock/data';
import { Cover } from '../ui/Cover';
import { notify } from '../ui/toast';

/** Full-screen "Games Library": game list with thumbnails, the selected game's picture and description. */
export function GamesLibrary({ onClose }: { onClose: () => void }) {
  const scope = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(MOCK_GAMES[0].id);
  const game = MOCK_GAMES.find((g) => g.id === focused) ?? MOCK_GAMES[0];

  useEffect(() => void focusFirst(scope.current), []);

  useInputLayer((action) => {
    if (action === 'guide') return false;
    if (action === 'back') {
      sounds.play('back');
      onClose();
      return true;
    }
    const r = navigate(action, scope.current);
    if (r === 'moved') sounds.play('move');
    if (r === 'activated') sounds.play('select');
    return true;
  });

  return (
    <div className="page library" ref={scope}>
      <div className="page-title">Games Library</div>
      <div className="games-body">
        <div className="game-list" data-scroll>
          {MOCK_GAMES.map((g) => (
            <button key={g.id} className="game-row" data-nav data-nav-id={`game-${g.id}`} onFocus={() => setFocused(g.id)} onClick={() => notify('Launching games', 'Arrives in build phase 4', '▶')}>
              <span className="game-thumb"><Cover title={g.title} wide /></span>
              <span className="row-text">
                <span className="row-label">{g.title}</span>
                <span className="row-sub">{g.developer}</span>
              </span>
              <span className="game-badge">{g.source === 'steam' ? 'STEAM' : 'PC'}</span>
            </button>
          ))}
        </div>
        <div className="game-side">
          <div className="game-preview" key={game.id}><Cover title={game.title} wide /></div>
          <p className="game-desc">{game.description}</p>
          <div className="game-stat">
            <span>{game.hours} hours played</span>
            <span>Last played {game.lastPlayed.toLowerCase()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
