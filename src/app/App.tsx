import {ConfigProvider} from 'antd';
import {lazy, Suspense, useRef, useState} from 'react';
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
import type {GameOption} from '../types/game';
import {DEFAULT_REVIEW_LIMIT} from '../utils/constants';

const SourceReviewPage = lazy(() => import('../pages/SourceReviewPage.tsx'));
const ResultGrid = lazy(() => import('../components/results/ResultGrid'));
const LearningJourneyPage = lazy(() => import('../pages/LearningJourneyPage.tsx'));

type AnalysisContext = {
    game: GameOption;
    reviewLimit: number;
    mode: AnalysisMode;
};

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
    const [currentPage, setCurrentPage] = useState<AppPage>('home');
    const [limit, setLimit] = useState(DEFAULT_REVIEW_LIMIT);
    const [analysisMode, setAnalysisMode] = useState<AnalysisMode>(env.defaultAnalysisMode);
    const [analysisContext, setAnalysisContext] = useState<AnalysisContext | null>(null);
    const scrollToReport = useRef(false);
    const {query, selectedGame, suggestions, handleQueryChange, handleSelect} = useGameSearch();
    const {result, loading, error, progress, runAnalysis} = useAnalyzeReviews();
    const dataSourceMode = env.mockMode ? 'mock' : 'live';
    const isHome = currentPage === 'home';

    const handleAnalyze = async () => {
        if (loading) return;
        const analyzedResult = await runAnalysis(selectedGame, limit, analysisMode);
        if (analyzedResult && selectedGame) {
            scrollToReport.current = true;
            setAnalysisContext({game: selectedGame, reviewLimit: limit, mode: analysisMode});
        }
    };

    const handleNavigate = (page: AppPage) => {
        if (page !== currentPage) {
            setCurrentPage(page);
            window.scrollTo({top: 0, behavior: 'instant'});
        }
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
                            <div className="workspace-document">
                                {currentPage === 'source-review' ? <SourceReviewPage /> : <LearningJourneyPage />}
                            </div>
                        </Suspense>
                    )}
                </main>
            </div>
        </ConfigProvider>
    );
}

export default App;
