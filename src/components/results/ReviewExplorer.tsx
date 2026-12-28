import {useMemo, useRef, useState} from 'react';
import {CommentOutlined, LikeOutlined, WarningOutlined} from '@ant-design/icons';
import {Pagination} from 'antd';
import {findings, getDemoReviews, matchesFinding} from '../../data/mock/mockAnalyzeResult';
import type {AnalyzeInsightItem} from '../../types/analyze';
import SectionCard from '../common/SectionCard';
import './reviewExplorer.css';

type ReviewExplorerProps = {
    appId: string;
    limit: number;
};

const pageSize = 5;

function ReviewExplorer({appId, limit}: ReviewExplorerProps) {
    const [finding, setFinding] = useState<AnalyzeInsightItem | null>(null);
    const [sentiment, setSentiment] = useState('');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const explorer = useRef<HTMLDivElement>(null);
    const {reviews, topics, praises, issues} = useMemo(() => {
        const reviews = getDemoReviews(appId, limit);
        return {
            reviews,
            topics: findings(appId, reviews, 'topic'),
            praises: findings(appId, reviews, 'praise'),
            issues: findings(appId, reviews, 'issue'),
        };
    }, [appId, limit]);
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = reviews.filter(review =>
        (!finding || matchesFinding(review, finding.kind, finding.label)) &&
        (!sentiment || review.sentiment === sentiment) &&
        review.review_text.toLowerCase().includes(normalizedQuery)
    );
    const start = (page - 1) * pageSize;

    const showReviews = () => {
        explorer.current?.focus({preventScroll: true});
        explorer.current?.scrollIntoView({block: 'start'});
    };

    const selectFinding = (item: AnalyzeInsightItem | null) => {
        setFinding(item);
        setSentiment('');
        setQuery('');
        setPage(1);
    };

    const findingButton = (item: AnalyzeInsightItem) => (
        <button
            key={item.id}
            type="button"
            aria-label={`${item.label}, ${item.evidence_count} ${item.evidence_count === 1 ? 'review' : 'reviews'}`}
            aria-pressed={finding?.id === item.id}
            onClick={() => {
                selectFinding(item);
                showReviews();
            }}
        >
            {item.label}{' '}
            <strong>{item.evidence_count}</strong>
        </button>
    );

    return (
        <div className="demo-dashboard">
            <div className="report-overview">
                <SectionCard title="What players love" icon={<LikeOutlined />}>
                    <div className="review-findings">
                        {praises.length ? praises.map(findingButton) : (
                            <p className="report-muted">No praise in this sample.</p>
                        )}
                    </div>
                </SectionCard>
                <SectionCard title="Common complaints" icon={<WarningOutlined />}>
                    <div className="review-findings">
                        {issues.length ? issues.map(findingButton) : (
                            <p className="report-muted">No complaints in this sample.</p>
                        )}
                    </div>
                </SectionCard>
            </div>
            <div className="review-explorer" ref={explorer} tabIndex={-1}>
                <SectionCard title="Review explorer" icon={<CommentOutlined />}>
                    <div className="review-topics" role="group" aria-label="Topics">
                        <button type="button" aria-pressed={!finding} onClick={() => selectFinding(null)}>
                            All reviews <strong>{limit}</strong>
                        </button>
                        {topics.map(findingButton)}
                    </div>
                    <div className="review-filters">
                        <input
                            type="search"
                            aria-label="Search review text"
                            placeholder="Search review text"
                            value={query}
                            onChange={event => {
                                setQuery(event.target.value);
                                setPage(1);
                            }}
                        />
                        <select
                            aria-label="Filter by sentiment"
                            value={sentiment}
                            onChange={event => {
                                setSentiment(event.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All sentiments</option>
                            <option value="positive">Positive</option>
                            <option value="neutral">Neutral</option>
                            <option value="negative">Negative</option>
                        </select>
                        <button type="button" onClick={() => selectFinding(null)}>Reset filters</button>
                    </div>
                    <p role="status" className="review-count">
                        {filtered.length} of {limit} simulated reviews{finding && ` · ${finding.label}`}
                    </p>
                    {filtered.length === 0 && <p>No reviews match these filters.</p>}
                    <ul className="sample-reviews">
                        {filtered.slice(start, start + pageSize).map(review => (
                            <li key={review.review_id}>
                                <div className="review-meta">
                                    <strong className={`report-sentiment-${review.sentiment}`}>{review.sentiment}</strong>
                                    <span>{review.playtime_hours}h played</span>
                                    <span>{review.helpful_votes} helpful</span>
                                    <time>{review.reviewed_at?.slice(0, 10)}</time>
                                </div>
                                <p>{review.review_text}</p>
                                <small>{review.topics.join(' · ')}</small>
                            </li>
                        ))}
                    </ul>
                    <Pagination
                        current={page}
                        pageSize={pageSize}
                        total={filtered.length}
                        showSizeChanger={false}
                        hideOnSinglePage
                        simple
                        onChange={nextPage => {
                            setPage(nextPage);
                            showReviews();
                        }}
                    />
                </SectionCard>
            </div>
        </div>
    );
}

export default ReviewExplorer;
