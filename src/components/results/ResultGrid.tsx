import {useRef} from 'react';
import type {AnalyzeResult} from '../../types/analyze';
import type {GameOption} from '../../types/game';
import AdvancedResultView from './AdvancedResultView';
import ReviewExplorer, {type ExplorerHandle} from './ReviewExplorer';
import SentimentChart from './SentimentChart';
import StandardResultView from './StandardResultView';
import SummaryPanel from './SummaryPanel';

type ResultGridProps = {
    result: AnalyzeResult;
    onCompare?: () => void;
    onViewHistory?: () => void;
    dataSourceMode: 'mock' | 'live';
    analysisContext: {game: GameOption; reviewLimit: number} | null;
};

function ResultGrid({result, onCompare, onViewHistory, dataSourceMode, analysisContext}: ResultGridProps) {
    const reviewList = useRef<ExplorerHandle>(null);
    const advanced = result.mode === 'advanced';
    const game = analysisContext?.game;
    const reviewCount = (advanced ? result.reviewCount : undefined) ?? analysisContext?.reviewLimit;
    const explorer = dataSourceMode === 'mock' && game && reviewCount ? (
        <ReviewExplorer ref={reviewList} appId={game.appId} limit={reviewCount} />
    ) : null;

    return (
        <section className="workspace-report" aria-labelledby="report-title">
            <header className="report-heading">
                <div>
                    <h2 id="report-title">{result.gameTitle}</h2>
                    <p>
                        {[game?.genre, game?.releaseYear, game ? `Steam App ID ${game.appId}` : null, reviewCount != null ? `${reviewCount} reviews` : null]
                            .filter(Boolean)
                            .join(' · ')}
                    </p>
                </div>
                <span className="report-mode">{advanced ? 'Advanced report' : 'Standard report'}{dataSourceMode === 'mock' ? ' · Demo' : ''}</span>
            </header>
            {explorer && (
                <div className="lab-actions report-actions">
                    <button className="lab-primary" onClick={() => reviewList.current?.show('')}>Explore reviews ↓</button>
                    <button onClick={onCompare}>Compare</button>
                    <button onClick={onViewHistory}>History</button>
                </div>
            )}
            <div className="report-overview">
                <SummaryPanel summary={result.summary} />
                <SentimentChart
                    sentiment={result.sentiment}
                    onFilter={explorer ? tone => reviewList.current?.show(tone) : undefined}
                />
            </div>
            {advanced ? (
                <AdvancedResultView result={result}>{explorer}</AdvancedResultView>
            ) : explorer ?? <StandardResultView result={result} />}
        </section>
    );
}

export default ResultGrid;
