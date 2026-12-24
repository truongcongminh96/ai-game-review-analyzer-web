import {LikeOutlined, WarningOutlined} from '@ant-design/icons';
import SectionCard from '../common/SectionCard';

type InsightListProps = {
    title: string;
    items: string[];
    variant: 'love' | 'complaint';
};

function InsightList({title, items, variant}: InsightListProps) {
    const positive = variant === 'love';

    return (
        <SectionCard
            title={title}
            icon={positive ? <LikeOutlined /> : <WarningOutlined />}
            iconTone={positive ? 'cyan' : 'ember'}
        >
            {items.length ? (
                <ul className="report-insights">
                    {items.map((item, index) => {
                        const match = item.trim().match(/^(.*?)\s*\((\d{1,3}%)\)$/);
                        return (
                            <li key={`${item}-${index}`}>
                                <span>{match?.[1] || item}</span>
                                {match ? <strong>{match[2]}</strong> : null}
                            </li>
                        );
                    })}
                </ul>
            ) : <p className="report-muted">No items in this sample.</p>}
        </SectionCard>
    );
}

export default InsightList;
