import {
    BarChartOutlined,
    BookOutlined,
    CodeOutlined,
    DashboardOutlined,
} from '@ant-design/icons';

const pages = [
    {id: 'home', label: 'Review analyzer', icon: DashboardOutlined},
    {id: 'source-review', label: 'Source review', icon: CodeOutlined},
    {id: 'learning-journey', label: 'Learning journey', icon: BookOutlined},
] as const;

export type AppPage = typeof pages[number]['id'];

type AppHeaderProps = {
    currentPage: AppPage;
    onNavigate: (page: AppPage) => void;
};

function AppHeader({currentPage, onNavigate}: AppHeaderProps) {
    return (
        <aside className="workspace-sidebar">
            <button className="workspace-brand" type="button" onClick={() => onNavigate('home')}>
                <span className="workspace-brand-mark" aria-hidden="true"><BarChartOutlined /></span>
                <span>Review Lab</span>
            </button>

            <nav className="workspace-nav" aria-label="Workspace">
                {pages.map(({id, label, icon: Icon}) => (
                    <button
                        key={id}
                        type="button"
                        aria-current={currentPage === id ? 'page' : undefined}
                        onClick={() => onNavigate(id)}
                    >
                        <Icon aria-hidden="true" />
                        <span>{label}</span>
                    </button>
                ))}
            </nav>
        </aside>
    );
}

export default AppHeader;
