import {
    CalendarOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    LikeOutlined,
    MessageOutlined,
    ProfileOutlined,
    WarningOutlined,
} from '@ant-design/icons';
import {Button, Drawer, Empty, Skeleton, Space, Tag, Typography} from 'antd';
import type {
    AnalyzeEvidenceItem,
    AnalyzeEvidenceResponse,
    AnalyzeInsightItem,
} from '../../types/analyze';

type EvidenceDrawerProps = {
    open: boolean;
    insight: AnalyzeInsightItem | null;
    evidence: AnalyzeEvidenceResponse | null;
    loading: boolean;
    error: string | null;
    onClose: () => void;
    onRetry: () => void;
};

const KIND_THEME: Record<
    AnalyzeInsightItem['kind'],
    {
        label: string;
        border: string;
        background: string;
        color: string;
    }
> = {
    praise: {
        label: 'Praise Signal',
        border: '1px solid rgba(153,176,112,0.24)',
        background: 'var(--workspace-green-wash)',
        color: 'var(--workspace-green)',
    },
    issue: {
        label: 'Issue Signal',
        border: '1px solid rgba(176,104,88,0.22)',
        background: 'var(--workspace-accent-wash)',
        color: 'var(--workspace-accent)',
    },
    topic: {
        label: 'Topic Signal',
        border: '1px solid rgba(117,148,144,0.20)',
        background: 'var(--workspace-green-wash)',
        color: 'var(--workspace-green)',
    },
};

const formatReviewedAt = (value: string | undefined) => {
    if (!value) {
        return 'Reviewed date unavailable';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
};

const formatRecommendation = (value: boolean) => (value ? 'Recommended' : 'Not recommended');

const renderEvidenceMetaTags = (item: AnalyzeEvidenceItem) => {
    const recommendationTheme = item.voted_up
        ? {
              border: '1px solid rgba(153,176,112,0.24)',
              background: 'var(--workspace-green-wash)',
              color: 'var(--workspace-green)',
              icon: <CheckCircleOutlined />,
          }
        : {
              border: '1px solid rgba(176,104,88,0.22)',
              background: 'var(--workspace-accent-wash)',
              color: 'var(--workspace-accent)',
              icon: <WarningOutlined />,
          };

    return (
        <Space wrap size={[8, 8]}>
            <Tag
                className="hud-chip"
                style={{
                    margin: 0,
                    borderRadius: 999,
                    padding: '6px 12px',
                    border: recommendationTheme.border,
                    background: recommendationTheme.background,
                    color: recommendationTheme.color,
                    fontWeight: 700,
                }}
            >
                {recommendationTheme.icon} {formatRecommendation(item.voted_up)}
            </Tag>
            <Tag
                className="hud-chip"
                style={{
                    margin: 0,
                    borderRadius: 999,
                    padding: '6px 12px',
                    border: '1px solid rgba(94,231,255,0.18)',
                    background: 'var(--workspace-green-wash)',
                    color: 'var(--workspace-green)',
                    fontWeight: 700,
                }}
            >
                <LikeOutlined /> {item.helpful_votes} helpful
            </Tag>
            <Tag
                className="hud-chip"
                style={{
                    margin: 0,
                    borderRadius: 999,
                    padding: '6px 12px',
                    border: '1px solid rgba(191,151,83,0.20)',
                    background: 'var(--workspace-wash)',
                    color: 'var(--workspace-amber)',
                    fontWeight: 700,
                }}
            >
                <ClockCircleOutlined /> {item.playtime_hours.toFixed(1)}h playtime
            </Tag>
            <Tag
                className="hud-chip"
                style={{
                    margin: 0,
                    borderRadius: 999,
                    padding: '6px 12px',
                    border: '1px solid rgba(148,163,184,0.18)',
                    background: 'var(--workspace-wash)',
                    color: 'var(--workspace-muted)',
                    fontWeight: 700,
                }}
            >
                <CalendarOutlined /> {formatReviewedAt(item.reviewed_at)}
            </Tag>
            <Tag
                className="hud-chip"
                style={{
                    margin: 0,
                    borderRadius: 999,
                    padding: '6px 12px',
                    border: '1px solid rgba(148,163,184,0.18)',
                    background: 'var(--workspace-wash)',
                    color: 'var(--workspace-muted)',
                    fontWeight: 700,
                }}
            >
                <ProfileOutlined /> Review {item.review_id}
            </Tag>
        </Space>
    );
};

function EvidenceDrawer({
    open,
    insight,
    evidence,
    loading,
    error,
    onClose,
    onRetry,
}: EvidenceDrawerProps) {
    const {Paragraph, Text, Title} = Typography;
    const theme = insight ? KIND_THEME[insight.kind] : null;
    const evidenceCount = evidence?.total ?? evidence?.items.length ?? 0;

    return (
        <Drawer
            open={open}
            onClose={onClose}
            destroyOnClose={false}
            rootClassName="result-evidence-drawer"
            width="min(760px, calc(100vw - 24px))"
            title={
                <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
                    <span className="ui-kicker" style={{color: 'var(--workspace-muted)'}}>
                        Full Evidence Drill-down
                    </span>
                    <span className="ui-title-tight" style={{fontSize: 26, color: 'var(--workspace-ink)'}}>
                        {insight?.label ?? 'Evidence'}
                    </span>
                </div>
            }
            extra={
                insight && theme ? (
                    <Space wrap size={[8, 8]}>
                        <Tag
                            className="hud-chip"
                            style={{
                                margin: 0,
                                borderRadius: 999,
                                padding: '6px 12px',
                                border: theme.border,
                                background: theme.background,
                                color: theme.color,
                                fontWeight: 700,
                            }}
                        >
                            {theme.label}
                        </Tag>
                        <Tag
                            className="hud-chip"
                            style={{
                                margin: 0,
                                borderRadius: 999,
                                padding: '6px 12px',
                                border: '1px solid rgba(148,163,184,0.18)',
                                background: 'var(--workspace-wash)',
                                color: 'var(--workspace-ink)',
                                fontWeight: 700,
                            }}
                        >
                            {evidenceCount} evidence
                        </Tag>
                    </Space>
                ) : null
            }
            styles={{
                content: {
                    background: 'var(--workspace-surface)',
                    color: 'var(--workspace-ink)',
                },
                header: {
                    borderBottom: '1px solid rgba(148,163,184,0.10)',
                    padding: '18px 22px 16px',
                    background: 'var(--workspace-surface)',
                    color: 'var(--workspace-ink)',
                },
                body: {
                    padding: 22,
                    background: 'var(--workspace-surface)',
                },
            }}
        >
            <Space direction="vertical" size={16} style={{width: '100%'}}>
                <div
                    className="hud-panel hud-angled-panel"
                    style={{
                        padding: 18,
                        borderRadius: 20,
                        border: '1px solid rgba(255,255,255,0.08)',
                        background: 'var(--workspace-surface)',
                    }}
                >
                    <Text style={{display: 'block', color: 'var(--workspace-muted)', marginBottom: 8}}>
                        Evidence-backed trace
                    </Text>
                    <Paragraph style={{margin: 0, color: 'var(--workspace-muted)'}}>
                        Review snapshots stored for this run are shown below so you can verify the
                        signal against real player text instead of only trusting the summary.
                    </Paragraph>
                </div>

                {loading ? (
                    <Space direction="vertical" size={14} style={{width: '100%'}}>
                        {[0, 1, 2].map((index) => (
                            <div
                                key={index}
                                className="hud-panel hud-angled-panel"
                                style={{
                                    padding: 18,
                                    borderRadius: 20,
                                    border: '1px solid rgba(148,163,184,0.10)',
                                    background: 'var(--workspace-surface)',
                                }}
                            >
                                <Skeleton
                                    active
                                    title={{width: '32%'}}
                                    paragraph={{rows: 4}}
                                />
                            </div>
                        ))}
                    </Space>
                ) : null}

                {!loading && error ? (
                    <div
                        className="hud-shell hud-angled-shell"
                        role="alert"
                        style={{
                            borderRadius: 20,
                            border: '1px solid rgba(239,68,68,0.18)',
                            background: 'var(--workspace-accent-wash)',
                            color: 'var(--workspace-accent)',
                            boxShadow: '0 16px 36px rgba(0,0,0,0.18)',
                            padding: '16px 18px',
                        }}
                    >
                        <div style={{display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap'}}>
                            <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
                                <strong style={{fontSize: 16}}>Unable to load evidence</strong>
                                <span>{error}</span>
                            </div>

                            <Button
                                onClick={onRetry}
                                style={{
                                    borderRadius: 12,
                                    border: '1px solid rgba(255,255,255,0.14)',
                                    background: 'var(--workspace-surface)',
                                    color: 'var(--workspace-ink)',
                                    fontWeight: 700,
                                }}
                            >
                                Retry
                            </Button>
                        </div>
                    </div>
                ) : null}

                {!loading && !error && evidence && evidence.items.length === 0 ? (
                    <div
                        className="hud-panel hud-angled-panel"
                        style={{
                            padding: 28,
                            borderRadius: 20,
                            border: '1px solid rgba(148,163,184,0.10)',
                            background: 'var(--workspace-wash)',
                        }}
                    >
                        <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description={
                                <span style={{color: 'var(--workspace-muted)'}}>
                                    No evidence snapshots were returned for this label.
                                </span>
                            }
                        />
                    </div>
                ) : null}

                {!loading && !error && evidence?.items.length ? (
                    <Space direction="vertical" size={14} style={{width: '100%'}}>
                        {evidence.items.map((item, index) => {
                            const reviewText = item.review_text?.trim() || item.quote.trim();

                            return (
                                <div
                                    key={`${item.review_id}-${index}`}
                                    className="hud-panel hud-angled-panel"
                                    style={{
                                        padding: 18,
                                        borderRadius: 20,
                                        border: '1px solid rgba(148,163,184,0.10)',
                                        background: 'var(--workspace-surface)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 14,
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            gap: 12,
                                            flexWrap: 'wrap',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <Title level={4} className="ui-title-tight" style={{margin: 0}}>
                                            Evidence #{index + 1}
                                        </Title>
                                        {renderEvidenceMetaTags(item)}
                                    </div>

                                    <div
                                        style={{
                                            padding: 16,
                                            borderRadius: 18,
                                            border: theme?.border ?? '1px solid rgba(148,163,184,0.12)',
                                            background: 'var(--workspace-wash)',
                                        }}
                                    >
                                        <Text style={{display: 'block', color: 'var(--workspace-muted)', marginBottom: 8}}>
                                            Quote
                                        </Text>
                                        <Paragraph
                                            className="ui-copy-strong"
                                            style={{
                                                margin: 0,
                                                color: 'var(--workspace-ink)',
                                                lineHeight: 1.8,
                                            }}
                                        >
                                            “{item.quote}”
                                        </Paragraph>
                                    </div>

                                    <div
                                        style={{
                                            padding: 16,
                                            borderRadius: 18,
                                            border: '1px solid rgba(148,163,184,0.10)',
                                            background: 'var(--workspace-wash)',
                                        }}
                                    >
                                        <Text style={{display: 'block', color: 'var(--workspace-muted)', marginBottom: 8}}>
                                            <MessageOutlined /> Full review text
                                        </Text>
                                        <Paragraph
                                            style={{
                                                margin: 0,
                                                color: 'var(--workspace-ink)',
                                                lineHeight: 1.8,
                                                whiteSpace: 'pre-wrap',
                                            }}
                                        >
                                            {reviewText}
                                        </Paragraph>
                                    </div>
                                </div>
                            );
                        })}
                    </Space>
                ) : null}
            </Space>
        </Drawer>
    );
}

export default EvidenceDrawer;
