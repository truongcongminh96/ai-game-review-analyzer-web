import {ArrowUpOutlined, CheckOutlined, PlaySquareOutlined} from '@ant-design/icons';
import {env} from '../../config/env';
import {demoGames, mockGames} from '../../data/mock/mockGames';
import type {GameOption} from '../../types/game';
import {buildSteamCapsuleImage, buildSteamHeaderImage} from '../../utils/steam';

type HeroGameShowcaseProps = {
    selectedGame: GameOption | null;
    onSelect: (appId: string) => void;
};

function HeroGameShowcase({selectedGame, onSelect}: HeroGameShowcaseProps) {
    const sampleGames = env.mockMode ? demoGames : mockGames.slice(0, 4);

    return (
        <section className="workspace-panel game-library" aria-labelledby="game-library-title">
            <div className="workspace-panel-heading">
                <span className="workspace-section-icon"><PlaySquareOutlined /></span>
                <h2 id="game-library-title">Sample games</h2>
            </div>

            {selectedGame ? (
                <div className="game-library-feature">
                    <img
                        key={selectedGame.appId}
                        src={selectedGame.coverUrl || buildSteamHeaderImage(selectedGame.appId)}
                        alt=""
                        onError={(event) => {event.currentTarget.hidden = true;}}
                    />
                    <div className="game-library-feature-copy">
                        <span>Steam App ID {selectedGame.appId}</span>
                        <strong>{selectedGame.label}</strong>
                    </div>
                </div>
            ) : null}

            <ul className="game-library-list">
                {sampleGames.map((game) => (
                    <li key={game.appId}>
                        <button
                            type="button"
                            className="game-library-option"
                            aria-pressed={selectedGame?.appId === game.appId}
                            onClick={() => onSelect(game.appId)}
                        >
                            <span className="game-library-thumbnail">
                                <PlaySquareOutlined aria-hidden="true" />
                                <img
                                    src={buildSteamCapsuleImage(game.appId)}
                                    alt=""
                                    onError={(event) => {event.currentTarget.hidden = true;}}
                                />
                            </span>
                            <span className="game-library-option-copy">
                                <strong>{game.label}</strong>
                                <small>{game.genre} · {game.releaseYear}</small>
                            </span>
                            {selectedGame?.appId === game.appId
                                ? <CheckOutlined aria-hidden="true" />
                                : <ArrowUpOutlined aria-hidden="true" className="game-library-arrow" />}
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default HeroGameShowcase;
