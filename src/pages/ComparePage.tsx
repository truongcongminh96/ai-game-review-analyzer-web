import {mockGames} from '../data/mock/mockGames';
import {getDemoReport} from '../data/mock/mockAnalyzeResult';
import type {Pair, Sample, SavedRun} from '../hooks/useReportHistory';
import {mapSentiment} from '../utils/resultMapper';

type CompareProps = {
    pair: Pair;
    onChange: (pair: Pair) => void;
    runs: SavedRun[];
    onOpen: (sample: Sample) => void;
    loading: boolean;
};

const tones = ['positive', 'neutral', 'negative'] as const;

function sampleDetails({game, reviewLimit, mode}: Sample) {
    const report = getDemoReport(game.appId, reviewLimit);
    return {
        sentiment: mapSentiment(report),
        praise: report.praises[0]?.label,
        issue: report.issues[0]?.label,
        topics: report.topics.slice(0, 3).map(item => item.label),
        reviewLimit,
        mode,
    };
}

function ComparePage({pair, onChange, runs, onOpen, loading}: CompareProps) {
    const [first, second] = pair;
    const [left, right] = pair.map(sampleDetails);
    const sameGame = first.game.appId === second.game.appId;

    const selectSample = (side: number, id: string) => {
        const game = mockGames.find(game => game.appId === id);
        const sample = game
            ? {game, reviewLimit: pair[side].reviewLimit, mode: pair[side].mode}
            : runs.find(run => String(run.savedAt) === id);
        if (!sample) return;
        onChange(side === 0 ? [sample, second] : [first, sample]);
    };

    return (
        <section className="lab-page">
            <header>
                <h1>Compare</h1>
                <p>Compare two games or saved reports using simulated reviews.</p>
            </header>
            <div className="compare-pickers">
                {pair.map((sample, side) => (
                    <label key={side}>
                        {side === 0 ? 'Reference' : 'Comparison'}
                        <select
                            aria-label={side === 0 ? 'Reference' : 'Comparison'}
                            value={'savedAt' in sample ? String(sample.savedAt) : sample.game.appId}
                            onChange={event => selectSample(side, event.target.value)}
                        >
                            <optgroup label="Sample games">
                                {mockGames.map(game => (
                                    <option key={game.appId} value={game.appId}>{game.label} · {sample.reviewLimit} reviews</option>
                                ))}
                            </optgroup>
                            {runs.length > 0 && (
                                <optgroup label="Saved reports">
                                    {runs.map(run => (
                                        <option key={run.savedAt} value={run.savedAt}>
                                            {run.game.label} · {run.reviewLimit} reviews · {run.mode} · {new Date(run.savedAt).toLocaleString()}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                        </select>
                    </label>
                ))}
                <button className="swap-samples" onClick={() => onChange([second, first])}>Swap ⇄</button>
            </div>
            {sameGame && (
                <p role="status" className="advanced-report-note">
                    {first.reviewLimit === second.reviewLimit
                        ? 'Both reports use the same simulated reviews. Select a different game or sample size to see changes.'
                        : `Both samples include the same ${Math.min(first.reviewLimit, second.reviewLimit)} most recent reviews.`}
                </p>
            )}
            <section className="workspace-panel comparison" aria-live="polite">
                <div className="workspace-panel-heading">
                    <h2>Sentiment</h2>
                </div>
                <div className="comparison-row comparison-legend">
                    <strong>{first.game.label} · {first.reviewLimit}</strong>
                    <strong>{second.game.label} · {second.reviewLimit}</strong>
                </div>
                {tones.map(tone => {
                    const change = right.sentiment[tone] - left.sentiment[tone];
                    return (
                        <div className="comparison-row" key={tone}>
                            <div className="comparison-metric">
                                <strong>{tone}</strong>
                                <span>{change > 0 ? '+' : ''}{change} pp</span>
                            </div>
                            {[left, right].map(({sentiment}, index) => (
                                <div key={index} className={`comparison-value report-sentiment-${tone}`}>
                                    <div className="report-sentiment-track" aria-hidden="true">
                                        <span style={{width: sentiment[tone] + '%'}} />
                                    </div>
                                    <strong>{sentiment[tone]}%</strong>
                                </div>
                            ))}
                        </div>
                    );
                })}
                <p>Changes in percentage points (pp) show the comparison minus the reference.</p>
            </section>
            <div className="report-overview">
                {[left, right].map((data, side) => (
                    <section key={side} className="workspace-panel compare-game">
                        <h2>{pair[side].game.label}</h2>
                        <p>{data.reviewLimit} reviews · {data.mode}</p>
                        <dl>
                            <dt>Top praise</dt><dd>{data.praise ?? 'None in this sample'}</dd>
                            <dt>Top complaint</dt><dd>{data.issue ?? 'None in this sample'}</dd>
                            <dt>Topics</dt><dd>{data.topics.join(' · ')}</dd>
                        </dl>
                        <button
                            disabled={loading}
                            aria-label={`Open report for ${pair[side].game.label}, ${data.reviewLimit} reviews`}
                            onClick={() => onOpen(pair[side])}
                        >
                            Open report →
                        </button>
                    </section>
                ))}
            </div>
        </section>
    );
}

export default ComparePage;
