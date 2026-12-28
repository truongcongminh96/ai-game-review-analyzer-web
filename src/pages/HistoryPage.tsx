import {useState} from 'react';
import {mockGames} from '../data/mock/mockGames';
import {getDemoReviews} from '../data/mock/mockAnalyzeResult';
import type {Pair, SavedRun} from '../hooks/useReportHistory';

type HistoryProps = {
    runs: SavedRun[];
    temporary: boolean;
    loading: boolean;
    onOpen: (run: SavedRun) => void;
    onCompare: (pair: Pair) => void;
    onRemove: (id: number) => void;
    onAnalyze: () => void;
};

function HistoryPage({runs, temporary, loading, onOpen, onCompare, onRemove, onAnalyze}: HistoryProps) {
    const [gameId, setGameId] = useState('');
    const [selected, setSelected] = useState<number[]>([]);
    const visible = runs.filter(run => !gameId || run.game.appId === gameId);
    const pair = selected.map(id => runs.find(run => run.savedAt === id));
    const [left, right] = pair;

    return (
        <section className="lab-page">
            <header>
                <h1>History</h1>
                <p>{temporary ? 'Browser storage is unavailable. This session keeps your reports in memory.'
                    : 'Your last 30 demo reports are saved in this browser.'}</p>
            </header>
            {runs.length === 0 ? (
                <div className="workspace-panel lab-empty">
                    <h2>No analyses yet</h2>
                    <button className="lab-primary" onClick={onAnalyze}>New analysis →</button>
                </div>
            ) : (
                <>
                    <div className="lab-actions">
                        <select aria-label="Filter history by game" value={gameId} onChange={event => {
                            setGameId(event.target.value);
                            setSelected([]);
                        }}>
                            <option value="">All games</option>
                            {mockGames.map(game => <option key={game.appId} value={game.appId}>{game.label}</option>)}
                        </select>
                        <button className="lab-primary" disabled={!left || !right}
                            onClick={() => left && right && onCompare([left, right])}>
                            Compare selected ({selected.length}/2)
                        </button>
                    </div>
                    <ul className="workspace-panel history-list">
                        {visible.map(run => {
                            const {game, reviewLimit, mode, savedAt} = run;
                            const reviews = getDemoReviews(game.appId, reviewLimit);
                            const positives = reviews.filter(review => review.sentiment === 'positive').length;
                            const checked = selected.includes(savedAt);
                            const date = new Date(savedAt).toLocaleString();

                            return (
                                <li key={savedAt}>
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            disabled={!checked && selected.length === 2}
                                            onChange={() => setSelected(checked
                                                ? selected.filter(id => id !== savedAt)
                                                : [...selected, savedAt])}
                                        />
                                        <span>
                                            <strong>{game.label}</strong>
                                            <small>{date} · {mode} · {reviewLimit} reviews</small>
                                        </span>
                                    </label>
                                    <span>{positives}/{reviewLimit} positive</span>
                                    <button disabled={loading} onClick={() => onOpen(run)}>Open report</button>
                                    <button aria-label={`Remove ${game.label} from history, ${date}`} onClick={() => {
                                        setSelected(selected.filter(id => id !== savedAt));
                                        onRemove(savedAt);
                                    }}>Remove</button>
                                </li>
                            );
                        })}
                    </ul>
                    {visible.length === 0 && <p>No reports for this game yet.</p>}
                </>
            )}
        </section>
    );
}

export default HistoryPage;
