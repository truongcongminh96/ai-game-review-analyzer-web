import {ConfigProvider} from 'antd';
import {lazy, Suspense, useEffect, useRef, useState} from 'react';
import EmptyBlock from '../components/common/EmptyBlock';
import ErrorBlock from '../components/common/ErrorBlock';
import LoadingBlock from '../components/common/LoadingBlock';
import AppHeader, {type AppPage} from '../components/layout/AppHeader';
import AppHero from '../components/layout/AppHero';
import HeroGameShowcase from '../components/layout/HeroGameShowcase';
import SearchPanel from '../components/search/SearchPanel';
import {env} from '../config/env';
import {useAnalyzeReviews} from '../hooks/useAnalyzeReviews';
import {useGameSearch} from '../hooks/useGameSearch';
import type {AnalysisMode} from '../types/analyze';
import {mockGames} from '../data/mock/mockGames';
import {useReportHistory, type Pair, type Sample} from '../hooks/useReportHistory';
import './library.css';
import {DEFAULT_REVIEW_LIMIT} from '../utils/constants';

const SourceReviewPage = lazy(() => import('../pages/SourceReviewPage.tsx'));
const ResultGrid = lazy(() => import('../components/results/ResultGrid'));
const LearningJourneyPage = lazy(() => import('../pages/LearningJourneyPage.tsx'));

const HistoryPage = lazy(() => import('../pages/HistoryPage'));
const ComparePage = lazy(() => import('../pages/ComparePage'));
const GameOpsPage = lazy(() => import('../pages/GameOpsPage'));
const EventPage = lazy(() => import('../pages/EventPage'));
const NhiPage = lazy(() => import('../pages/NhiPage'));

const linkedPages: AppPage[] = ['event', 'game-ops', 'nhi'];

function pageFromHash(): AppPage {
    return linkedPages.find(page => window.location.hash === '#' + page) ?? 'home';
}

function comparisonFor(sample?: Sample): Pair {
    const first = sample ?? {game: mockGames[0], reviewLimit: 100, mode: 'standard'};
    const otherGame = mockGames.find(game => game.appId !== first.game.appId) ?? mockGames[0];
    return [first, {game: otherGame, reviewLimit: first.reviewLimit, mode: first.mode}];
}

const workspaceTheme = {
    token: {
        colorPrimary: '#151515',
        colorText: '#151515',
        colorTextSecondary: '#555555',
        colorBorder: '#555555',
        colorBgContainer: '#ffffff',
        borderRadius: 0,
        controlHeightLG: 44,
        fontFamily: 'var(--workspace-ui)',
    },
};

function App() {
    const [currentPage, setCurrentPage] = useState<AppPage>(pageFromHash);
    useEffect(() => {
        function syncPage() {
            setCurrentPage(pageFromHash());
            window.scrollTo({top: 0, behavior: 'instant'});
        }
        window.addEventListener('hashchange', syncPage);
        return () => window.removeEventListener('hashchange', syncPage);
    }, []);
    const [limit, setLimit] = useState(DEFAULT_REVIEW_LIMIT);
    const [analysisMode, setAnalysisMode] = useState<AnalysisMode>(env.defaultAnalysisMode);
    const [analysisContext, setAnalysisContext] = useState<Sample | null>(null);
    const history = useReportHistory();
    const [comparison, setComparison] = useState<Pair>(() => comparisonFor());
    const scrollToReport = useRef(false);
    const {query, selectedGame, suggestions, handleQueryChange, handleSelect} = useGameSearch();
    const {result, loading, error, progress, runAnalysis, openSample} = useAnalyzeReviews();
    const dataSourceMode = env.mockMode ? 'mock' : 'live';
    const isHome = currentPage === 'home';

    const handleAnalyze = async () => {
        if (loading) return;
        const analyzedResult = await runAnalysis(selectedGame, limit, analysisMode);
        if (analyzedResult && selectedGame) {
            scrollToReport.current = true;
            const sample = {game: selectedGame, reviewLimit: limit, mode: analysisMode};
            setAnalysisContext(sample);
            if (env.mockMode) history.record(sample);
        }
    };

    const handleNavigate = (page: AppPage) => {
        if (page !== currentPage) {
            if (linkedPages.includes(page) || linkedPages.includes(currentPage)) {
                const url = new URL(window.location.href);
                url.hash = linkedPages.includes(page) ? page : '';
                window.history.pushState(null, '', url);
            }
            setCurrentPage(page);
            window.scrollTo({top: 0, behavior: 'instant'});
        }
    };

    const openReport = (sample: Sample) => {
        if (loading) return;
        handleSelect(sample.game.appId);
        setLimit(sample.reviewLimit);
        setAnalysisMode(sample.mode);
        setAnalysisContext(sample);
        scrollToReport.current = true;
        openSample(sample);
        handleNavigate('home');
    };

    const compare = (pair: Pair) => {
        setComparison(pair);
        handleNavigate('compare');
    };

    // Wait for the lazy report to mount so the loading placeholder doesn't limit scrolling.
    const handleReportMount = (report: HTMLDivElement | null) => {
        if (!report || !scrollToReport.current) {
            return;
        }

        scrollToReport.current = false;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        report.scrollIntoView({behavior: reducedMotion ? 'instant' : 'smooth', block: 'start'});
    };

    if (currentPage === 'event' || currentPage === 'nhi') {
        return (
            <Suspense fallback={null}>
                {currentPage === 'nhi' ? <NhiPage /> : <EventPage />}
            </Suspense>
        );
    }

    return (
        <ConfigProvider theme={workspaceTheme}>
            <div className="review-workspace">
                <AppHeader currentPage={currentPage} onNavigate={handleNavigate} />

                <main className="workspace-content">
                    {isHome ? (
                        <>
                            <AppHero />
                            <div className="workspace-grid">
                                <SearchPanel
                                    gameQuery={query}
                                    gameOptions={suggestions}
                                    selectedGame={selectedGame}
                                    limit={limit}
                                    analysisMode={analysisMode}
                                    loading={loading}
                                    onGameChange={handleQueryChange}
                                    onGameSelect={handleSelect}
                                    onLimitChange={setLimit}
                                    onAnalysisModeChange={setAnalysisMode}
                                    onAnalyze={handleAnalyze}
                                />
                                <HeroGameShowcase selectedGame={selectedGame} onSelect={handleSelect} loading={loading} />
                            </div>
                            <div className="workspace-output" aria-busy={loading}>
                                {error ? <ErrorBlock message={error} /> : null}
                                {loading ? (
                                    <LoadingBlock
                                        description={progress?.message}
                                        progressPercent={progress?.progressPercent}
                                        queueDebug={progress?.queueDebug}
                                        debug={progress?.debug}
                                    />
                                ) : result ? (
                                    <Suspense fallback={<LoadingBlock />}>
                                        <div className="report-content" ref={handleReportMount}>
                                            <ResultGrid
                                                result={result}
                                                onCompare={env.mockMode && analysisContext
                                                    ? () => compare(comparisonFor(analysisContext))
                                                    : undefined}
                                                onViewHistory={env.mockMode ? () => handleNavigate('history') : undefined}
                                                dataSourceMode={dataSourceMode}
                                                analysisContext={analysisContext}
                                            />
                                        </div>
                                    </Suspense>
                                ) : !error ? (
                                    <EmptyBlock
                                        title="Analysis report"
                                        description="Run an analysis to see player sentiment, common themes, and a review summary."
                                    />
                                ) : null}
                            </div>
                        </>
                    ) : (
                        <Suspense fallback={<LoadingBlock />}>
                            {currentPage === 'game-ops' ? (
                                <GameOpsPage />
                            ) : currentPage === 'history' ? (
                                <HistoryPage
                                    runs={history.runs}
                                    temporary={history.temporary}
                                    loading={loading}
                                    onOpen={openReport}
                                    onCompare={compare}
                                    onRemove={savedAt => {
                                        history.remove(savedAt);
                                        if (comparison.some(item => 'savedAt' in item && item.savedAt === savedAt)) {
                                            setComparison(comparisonFor());
                                        }
                                    }}
                                    onAnalyze={() => handleNavigate('home')}
                                />
                            ) : currentPage === 'compare' ? (
                                <ComparePage
                                    pair={comparison}
                                    onChange={setComparison}
                                    runs={history.runs}
                                    onOpen={openReport}
                                    loading={loading}
                                />
                            ) : (
                                <div className="workspace-document">
                                    {currentPage === 'source-review' ? <SourceReviewPage /> : <LearningJourneyPage />}
                                </div>
                            )}
                        </Suspense>
                    )}
                </main>
            </div>
        </ConfigProvider>
    );
}

export default App;
