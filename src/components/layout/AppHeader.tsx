import {env} from '../../config/env';

const pages = [
    {id: 'home', label: 'Analyzer'},
    {id: 'history', label: 'History'},
    {id: 'compare', label: 'Compare'},
    {id: 'game-ops', label: 'Game Ops'},
    {id: 'event', label: 'Event Demo'},
    {id: 'nhi', label: 'Nhi Live'},
    {id: 'source-review', label: 'Source review'},
    {id: 'learning-journey', label: 'Learning journey'},
] as const;

export type AppPage = typeof pages[number]['id'];

type AppHeaderProps = {
    currentPage: AppPage;
    onNavigate: (page: AppPage) => void;
};

function AppHeader({currentPage, onNavigate}: AppHeaderProps) {
    const visiblePages = env.mockMode ? pages : pages.filter(page => page.id !== 'history' && page.id !== 'compare');
    return (
        <header className="workspace-header">
            <button className="workspace-brand" type="button" onClick={() => onNavigate('home')}>
                <img src="/favicon.svg" alt="" width="36" height="32" />
                <span>Review Lab</span>
            </button>

            <nav className="workspace-nav" aria-label="Workspace">
                {visiblePages.map(({id, label}) => (
                    <button
                        key={id}
                        type="button"
                        aria-current={currentPage === id ? 'page' : undefined}
                        onClick={() => onNavigate(id)}
                    >
                        {label}
                    </button>
                ))}
            </nav>

            <span className="workspace-source">
                {env.mockMode || currentPage === 'game-ops' ? 'Demo data' : 'Live API'}
            </span>
        </header>
    );
}

export default AppHeader;
