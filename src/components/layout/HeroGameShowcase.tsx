import {ArrowRightOutlined, CheckOutlined, PlaySquareOutlined} from '@ant-design/icons';
import {env} from '../../config/env';
import {mockGames} from '../../data/mock/mockGames';
import type {GameOption} from '../../types/game';
import {buildSteamCapsuleImage} from '../../utils/steam';

type HeroGameShowcaseProps = {
    selectedGame: GameOption | null;
    loading: boolean;
    onSelect: (appId: string) => void;
};

function HeroGameShowcase({selectedGame, onSelect, loading}: HeroGameShowcaseProps) {
    const sampleGames = env.mockMode ? mockGames : mockGames.slice(0, 4);

    return (
        <section className="workspace-panel game-library" aria-labelledby="game-library-title">
            <div className="workspace-panel-heading">
                <span className="workspace-section-icon"><PlaySquareOutlined /></span>
                <h2 id="game-library-title">Sample games</h2>
            </div>

            <ul className={env.mockMode ? 'game-library-list game-library-demo' : 'game-library-list'}>
                {sampleGames.map((game) => (
                    <li key={game.appId}>
                        <button
                            type="button"
                            className="game-library-option"
                            disabled={loading}
                            aria-pressed={selectedGame?.appId === game.appId}
                            onClick={() => onSelect(game.appId)}
                        >
                            {env.mockMode ? (
                                <span aria-hidden="true" className={`game-monogram game-${game.appId}`}>
                                    {game.label.split(' ').map(word => word[0]).join('')}
                                </span>
                            ) : (
                                <span className="game-library-thumbnail">
                                    <PlaySquareOutlined aria-hidden="true" />
                                    <img
                                        src={buildSteamCapsuleImage(game.appId)}
                                        alt=""
                                        onError={(event) => {event.currentTarget.hidden = true;}}
                                    />
                                </span>
                            )}
                            <span className="game-library-option-copy">
                                <strong>{game.label}</strong>
                                <small>{game.genre} · {game.releaseYear}</small>
                            </span>
                            {selectedGame?.appId === game.appId
                                ? <CheckOutlined aria-hidden="true" />
                                : <ArrowRightOutlined aria-hidden="true" className="game-library-arrow" />}
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default HeroGameShowcase;
