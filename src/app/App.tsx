import {ConfigProvider, theme} from 'antd';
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
        colorPrimary: '#a3422f',
        colorText: '#272520',
        colorTextSecondary: '#655e53',
        colorBorder: '#d7cdbd',
        colorBgContainer: '#fffcf6',
        borderRadius: 7,
        fontFamily: 'var(--workspace-ui)',
    },
};

function App() {
    const [currentPage, setCurrentPage] = useState<AppPage>('home');
    const [limit, setLimit] = useState(DEFAULT_REVIEW_LIMIT);
    const [analysisMode, setAnalysisMode] = useState<AnalysisMode>(env.defaultAnalysisMode);
    const [analysisContext, setAnalysisContext] = useState<AnalysisContext | null>(null);
    const reportRef = useRef<HTMLDivElement | null>(null);
    const scrollToReport = useRef(false);
    const {query, selectedGame, suggestions, handleQueryChange, handleSelect} = useGameSearch();
    const {result, loading, error, progress, runAnalysis} = useAnalyzeReviews();
    const dataSourceMode = env.mockMode ? 'mock' : 'live';
    const isHome = currentPage === 'home';

    const handleAnalyze = async () => {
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

    useEffect(() => {
        if (!isHome || loading || !result || !scrollToReport.current) {
            return;
        }

        scrollToReport.current = false;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        reportRef.current?.scrollIntoView({behavior: reducedMotion ? 'instant' : 'smooth', block: 'start'});
    }, [isHome, loading, result, analysisContext]);

    return (
        <ConfigProvider theme={workspaceTheme}>
            <div className="review-workspace">
                <AppHeader currentPage={currentPage} onNavigate={handleNavigate} />

                <div className="workspace-main">
                    <header className="workspace-topbar">
                        <span>Steam Review Analyzer</span>
                        <span className={`workspace-source workspace-source-${dataSourceMode}`}>
                            {env.mockMode ? 'Demo data' : 'Live API'}
                        </span>
                    </header>

                    <main className="workspace-content">
                        {isHome ? (
                            <>
                                <AppHero />
                                <div className="workspace-grid">
                                    <SearchPanel
                                        gameQuery={query}
                                        gameOptions={suggestions}
                                        limit={limit}
                                        analysisMode={analysisMode}
                                        loading={loading}
                                        onGameChange={handleQueryChange}
                                        onGameSelect={handleSelect}
                                        onLimitChange={setLimit}
                                        onAnalysisModeChange={setAnalysisMode}
                                        onAnalyze={handleAnalyze}
                                    />
                                    <HeroGameShowcase selectedGame={selectedGame} onSelect={handleSelect} />
                                </div>
                                <div className="workspace-output" ref={reportRef}>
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
                                            <ResultGrid
                                                result={result}
                                                dataSourceMode={dataSourceMode}
                                                analysisContext={analysisContext}
                                            />
                                        </Suspense>
                                    ) : !error ? (
                                        <EmptyBlock
                                            title="Analysis report"
                                            description="Run an analysis to see a summary, sentiment, and the topics players talk about most."
                                        />
                                    ) : null}
                                </div>
                            </>
                        ) : (
                            <Suspense fallback={<LoadingBlock />}>
                                <ConfigProvider theme={{algorithm: theme.darkAlgorithm, token: {colorPrimary: '#d68a61', colorText: '#f5eee3', colorTextSecondary: '#c3b7a8', colorBgContainer: '#282520'}}}>
                                    <div className="workspace-document">
                                        {currentPage === 'source-review' ? <SourceReviewPage /> : <LearningJourneyPage />}
                                    </div>
                                </ConfigProvider>
                            </Suspense>
                        )}
                    </main>
                </div>
            </div>
        </ConfigProvider>
    );
}

export default App;
