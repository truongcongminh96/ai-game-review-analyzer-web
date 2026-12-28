import {
    BranchesOutlined,
    EyeOutlined,
    ExperimentOutlined,
    HistoryOutlined,
    RiseOutlined,
} from '@ant-design/icons';
import {Button, Col, Row, Space, Tag, Tooltip, Typography} from 'antd';
import {env} from '../../config/env';
import {useState} from 'react';
import {compareAnalysisRuns, getGameHistory} from '../../services/api';
import type {
    AnalyzeCompareResponse,
    AnalyzeEvidenceItem,
    AnalyzeInsightItem,
    AnalyzeRunDetail,
} from '../../types/analyze';
import EvidenceTooltipContent from './EvidenceTooltipContent';
import SectionCard from '../common/SectionCard';

type AdvancedInsightsPanelProps = {
    report: AnalyzeRunDetail;
    onSelectInsight?: (item: AnalyzeInsightItem) => void;
};

const confidencePercent = (value: number) => `${Math.round(value * 100)}%`;

const formatBatchSizes = (batchSizes: number[] | undefined) => {
    if (!Array.isArray(batchSizes) || batchSizes.length === 0) {
        return null;
    }

    return batchSizes.join(' / ');
};

const formatEvidenceMeta = (evidence: AnalyzeEvidenceItem) =>
    [
        evidence.voted_up ? 'Recommended' : 'Not recommended',
        `${evidence.playtime_hours.toFixed(1)}h played`,
        `${evidence.helpful_votes} helpful`,
    ].join(' • ');

const buildCompareTone = (value: number) => {
    if (value > 0) {
        return {
            border: '1px solid rgba(153,176,112,0.24)',
            background: 'var(--workspace-green-wash)',
            color: 'var(--workspace-green)',
            prefix: '+',
        };
    }

    if (value < 0) {
        return {
            border: '1px solid rgba(176,104,88,0.22)',
            background: 'var(--workspace-accent-wash)',
            color: 'var(--workspace-accent)',
            prefix: '',
        };
    }

    return {
        border: '1px solid rgba(148,163,184,0.22)',
        background: 'var(--workspace-wash)',
        color: 'var(--workspace-muted)',
        prefix: '',
    };
};

const renderInsightCard = (
    title: string,
    item: AnalyzeInsightItem | undefined,
    tone: {
        border: string;
        background: string;
        accent: string;
    },
    onSelectInsight?: (item: AnalyzeInsightItem) => void
) => {
    const {Paragraph, Text, Title} = Typography;

    if (!item) {
        return (
            <div
                className="hud-panel hud-angled-panel"
                style={{
                    height: '100%',
                    padding: 18,
                    borderRadius: 20,
                    border: tone.border,
                    background: tone.background,
                }}
            >
                <Text style={{color: 'var(--workspace-muted)'}}>No signal captured for {title.toLowerCase()} yet.</Text>
            </div>
        );
    }

    const sample = item.sample_evidence?.[0];
    const canInspectEvidence = Boolean(onSelectInsight) && item.evidence_count > 0;
    const cardButton = (
        <button
            type="button"
            className="result-evidence-trigger"
            onClick={canInspectEvidence ? () => onSelectInsight?.(item) : undefined}
            disabled={!canInspectEvidence}
            aria-label={canInspectEvidence ? `Open full evidence for ${item.label}` : undefined}
            style={{
                height: '100%',
                width: '100%',
                padding: 0,
                border: 'none',
                background: 'transparent',
                textAlign: 'left',
                cursor: canInspectEvidence ? 'pointer' : 'default',
            }}
        >
            <div>
                <div
                    className="hud-panel hud-angled-panel result-evidence-trigger-card"
                    style={{
                        height: '100%',
                        padding: 18,
                        borderRadius: 18,
                        border: tone.border,
                        background: tone.background,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 14,
                        boxShadow: canInspectEvidence
                            ? '0 14px 28px rgba(2, 6, 23, 0.18)'
                            : 'none',
                    }}
                >
                    <div style={{display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap'}}>
                        <span
                            style={{
                                color: tone.accent,
                                fontSize: 12,
                                fontWeight: 700,
                                letterSpacing: '0.14em',
                                textTransform: 'uppercase',
                            }}
                        >
                            {title}
                        </span>
                        <Space wrap size={[8, 8]}>
                            <Tag
                                className="hud-chip"
                                style={{
                                    margin: 0,
                                    borderRadius: 999,
                                    padding: '4px 10px',
                                    border: tone.border,
                                    background: 'var(--workspace-wash)',
                                    color: 'var(--workspace-ink)',
                                    fontWeight: 700,
                                }}
                            >
                                {confidencePercent(item.confidence)} {env.mockMode ? 'of sample' : 'confidence'}
                            </Tag>
                            <Tag
                                className="hud-chip"
                                style={{
                                    margin: 0,
                                    borderRadius: 999,
                                    padding: '4px 10px',
                                    border: tone.border,
                                    background: 'var(--workspace-wash)',
                                    color: tone.accent,
                                    fontWeight: 700,
                                }}
                            >
                                {item.evidence_count} {item.evidence_count === 1 ? 'review' : 'reviews'}
                            </Tag>
                        </Space>
                    </div>

                    <div>
                        <Title level={4} className="ui-title-tight" style={{margin: 0, color: 'var(--workspace-ink)'}}>
                            {item.label}
                        </Title>
                        <Paragraph style={{margin: '10px 0 0', color: 'var(--workspace-muted)'}}>
                            {item.summary}
                        </Paragraph>
                    </div>

                    {typeof item.severity === 'number' ? (
                        <span style={{color: 'var(--workspace-accent)', fontWeight: 700}}>
                            Severity {item.severity}/5
                        </span>
                    ) : null}

                    {sample ? (
                        <div
                            style={{
                                borderRadius: 18,
                                border: '1px solid rgba(255,255,255,0.08)',
                                background: 'var(--workspace-wash)',
                                padding: 14,
                            }}
                        >
                            <Text style={{display: 'block', color: 'var(--workspace-muted)', marginBottom: 8}}>
                                Sample evidence
                            </Text>
                            <Paragraph style={{margin: 0, color: 'var(--workspace-ink)', fontSize: 15, lineHeight: 1.7}}>
                                “{sample.quote}”
                            </Paragraph>
                            <Text style={{display: 'block', marginTop: 10, color: 'var(--workspace-muted)'}}>
                                {formatEvidenceMeta(sample)}
                            </Text>
                        </div>
                    ) : null}

                    {canInspectEvidence ? (
                        <Text
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                color: tone.accent,
                                fontWeight: 700,
                            }}
                        >
                            <EyeOutlined />
                            Open full evidence
                        </Text>
                    ) : null}
                </div>
            </div>
        </button>
    );

    return canInspectEvidence ? (
        <Tooltip
            title={
                <EvidenceTooltipContent
                    evidenceCount={item.evidence_count}
                    kind={item.kind}
                />
            }
            overlayClassName={`result-evidence-tooltip result-evidence-tooltip-${item.kind}`}
            mouseEnterDelay={0.2}
            placement="top"
        >
            {cardButton}
        </Tooltip>
    ) : (
        cardButton
    );
};

function AdvancedInsightsPanel({report, onSelectInsight}: AdvancedInsightsPanelProps) {
    const {Paragraph, Text} = Typography;
    const [compareData, setCompareData] = useState<AnalyzeCompareResponse | null>(null);
    const [compareError, setCompareError] = useState<string | null>(null);
    const [compareLoading, setCompareLoading] = useState(false);
    const actualBatchSizes = formatBatchSizes(report.debug?.batch_sizes);

    const handleCompare = async () => {
        try {
            setCompareLoading(true);
            setCompareError(null);

            const history = await getGameHistory(report.game.app_id, 6);
            const previousRun = history.items.find((item) => item.run_id !== report.run_id);

            if (!previousRun) {
                setCompareData(null);
                setCompareError('No previous Advanced runs are available yet for this game.');
                return;
            }

            const comparison = await compareAnalysisRuns(previousRun.run_id, report.run_id);

            setCompareData(comparison);
        } catch (error) {
            console.error(error);
            setCompareError(
                error instanceof Error && error.message.trim()
                    ? error.message
                    : 'Unable to compare this run right now.'
            );
        } finally {
            setCompareLoading(false);
        }
    };

    return (
        <SectionCard
            title="Run details"
            icon={<ExperimentOutlined />}
            iconTone="hot"
            extra={
                <Tag
                    className="hud-chip"
                    style={{
                        marginInlineEnd: 0,
                        borderRadius: 999,
                        padding: '6px 12px',
                        border: '1px solid rgba(255,122,24,0.24)',
                        background: 'var(--workspace-accent-wash)',
                        color: 'var(--workspace-amber)',
                        fontWeight: 700,
                    }}
                >
                    {env.mockMode ? 'Demo sample' : 'Run ' + report.run_id.slice(0, 8)}
                </Tag>
            }
        >
            <Space direction="vertical" size={18} style={{width: '100%'}}>
                <div
                    className="hud-panel hud-angled-panel"
                    style={{
                        padding: 18,
                        borderRadius: 20,
                        border: '1px solid rgba(255,255,255,0.08)',
                        background: 'var(--workspace-surface)',
                    }}
                >
                    <div style={{display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap'}}>
                        <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
                            <Text
                                style={{
                                    color: 'var(--workspace-amber)',
                                    fontWeight: 700,
                                    letterSpacing: '0.12em',
                                    textTransform: 'uppercase',
                                }}
                            >
                                Evidence-backed analysis
                            </Text>
                        </div>

                        <Space wrap size={[10, 10]}>
                            <Tag
                                className="hud-chip"
                                style={{
                                    margin: 0,
                                    borderRadius: 999,
                                    padding: '6px 12px',
                                    border: '1px solid rgba(255,255,255,0.10)',
                                    background: 'var(--workspace-wash)',
                                    color: 'var(--workspace-ink)',
                                }}
                            >
                                <HistoryOutlined /> {report.overview.review_count ?? 0} reviews
                            </Tag>
                            <Tag
                                className="hud-chip"
                                style={{
                                    margin: 0,
                                    borderRadius: 999,
                                    padding: '6px 12px',
                                    border: '1px solid rgba(255,255,255,0.10)',
                                    background: 'var(--workspace-wash)',
                                    color: 'var(--workspace-green)',
                                }}
                            >
                                status {report.status}
                            </Tag>
                            {report.queue_debug ? (
                                <Tag
                                    className="hud-chip"
                                    style={{
                                        margin: 0,
                                        borderRadius: 999,
                                        padding: '6px 12px',
                                        border: '1px solid rgba(255,122,24,0.24)',
                                        background: 'var(--workspace-accent-wash)',
                                        color: 'var(--workspace-amber)',
                                    }}
                                >
                                    est. {report.queue_debug.estimated_batch_count} batches
                                </Tag>
                            ) : null}
                            {report.debug ? (
                                <Tag
                                    className="hud-chip"
                                    style={{
                                        margin: 0,
                                        borderRadius: 999,
                                        padding: '6px 12px',
                                        border: '1px solid rgba(153,176,112,0.24)',
                                        background: 'var(--workspace-green-wash)',
                                        color: 'var(--workspace-green)',
                                    }}
                                >
                                    actual {report.debug.batch_count} batches
                                </Tag>
                            ) : null}
                        </Space>
                    </div>
                </div>

                {report.queue_debug || report.debug ? (
                    <Row gutter={[16, 16]}>
                        {report.queue_debug ? (
                            <Col xs={24} lg={12}>
                                <div
                                    className="hud-panel hud-angled-panel"
                                    style={{
                                        height: '100%',
                                        padding: 18,
                                        borderRadius: 20,
                                        border: '1px solid rgba(255,122,24,0.18)',
                                        background: 'var(--workspace-surface)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 10,
                                    }}
                                >
                                    <Text style={{color: 'var(--workspace-amber)', fontWeight: 700}}>
                                        Queue estimate
                                    </Text>
                                    <Text style={{color: 'var(--workspace-ink)'}}>
                                        {report.queue_debug.estimated_batch_count} AI batches across{' '}
                                        {report.queue_debug.estimated_review_fetch_pages} Steam fetch pages
                                    </Text>
                                    <Text style={{color: 'var(--workspace-muted)'}}>
                                        Limits {report.queue_debug.batch_size_limit} reviews/batch and{' '}
                                        {report.queue_debug.batch_char_limit.toLocaleString()} chars/batch
                                    </Text>
                                </div>
                            </Col>
                        ) : null}

                        {report.debug ? (
                            <Col xs={24} lg={12}>
                                <div
                                    className="hud-panel hud-angled-panel"
                                    style={{
                                        height: '100%',
                                        padding: 18,
                                        borderRadius: 20,
                                        border: '1px solid rgba(153,176,112,0.18)',
                                        background: 'var(--workspace-surface)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 10,
                                    }}
                                >
                                    <Text style={{color: 'var(--workspace-green)', fontWeight: 700}}>
                                        Execution debug
                                    </Text>
                                    <Text style={{color: 'var(--workspace-ink)'}}>
                                        {report.debug.batch_count} actual AI batches
                                        {actualBatchSizes ? ` • sizes ${actualBatchSizes}` : ''}
                                    </Text>
                                    <Text style={{color: 'var(--workspace-muted)'}}>
                                        Limits {report.debug.batch_size_limit} reviews/batch and{' '}
                                        {report.debug.batch_char_limit.toLocaleString()} chars/batch
                                    </Text>
                                </div>
                            </Col>
                        ) : null}
                    </Row>
                ) : null}

                <Row gutter={[16, 16]}>
                    <Col xs={24} lg={8}>
                        {renderInsightCard('Top Praise', report.praises[0], {
                            border: '1px solid rgba(153,176,112,0.18)',
                            background: 'var(--workspace-surface)',
                            accent: 'var(--workspace-green)',
                        }, onSelectInsight)}
                    </Col>
                    <Col xs={24} lg={8}>
                        {renderInsightCard('Top Issue', report.issues[0], {
                            border: '1px solid rgba(176,104,88,0.18)',
                            background: 'var(--workspace-surface)',
                            accent: 'var(--workspace-accent)',
                        }, onSelectInsight)}
                    </Col>
                    <Col xs={24} lg={8}>
                        {renderInsightCard('Top Topic', report.topics[0], {
                            border: '1px solid rgba(94,231,255,0.18)',
                            background: 'var(--workspace-surface)',
                            accent: 'var(--workspace-green)',
                        }, onSelectInsight)}
                    </Col>
                </Row>

                <div
                    className="hud-panel hud-angled-panel"
                    style={{
                        padding: 18,
                        borderRadius: 20,
                        border: '1px solid rgba(255,255,255,0.08)',
                        background: 'var(--workspace-surface)',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 16,
                            flexWrap: 'wrap',
                            marginBottom: 14,
                        }}
                    >
                        <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
                            <Text style={{color: 'var(--workspace-ink)', fontWeight: 700}}>
                                {env.mockMode ? 'Compare review samples' : 'Compare with a previous run'}
                            </Text>
                            <Text style={{color: 'var(--workspace-muted)'}}>
                                {env.mockMode
                                    ? 'Compare sentiment with the oldest 50 simulated reviews. Samples above 50 overlap this set.'
                                    : 'Compare sentiment with another stored run for this game.'}
                            </Text>
                        </div>

                        <Button
                            icon={<BranchesOutlined />}
                            onClick={handleCompare}
                            loading={compareLoading}
                            style={{
                                borderRadius: 14,
                                border: '1px solid rgba(94,231,255,0.18)',
                                background: 'var(--workspace-green-wash)',
                                color: 'var(--workspace-green)',
                                fontWeight: 700,
                            }}
                        >
                            {env.mockMode ? 'Compare samples' : 'Compare runs'}
                        </Button>
                    </div>

                    {compareError ? (
                        <Text style={{color: 'var(--workspace-accent)'}}>{compareError}</Text>
                    ) : null}

                    {compareData ? (
                        <Space direction="vertical" size={14} style={{width: '100%'}}>
                            <Paragraph style={{margin: 0, color: 'var(--workspace-muted)'}}>
                                {compareData.summary}
                            </Paragraph>

                            <Space wrap size={[10, 10]}>
                                {(
                                    [
                                        ['Positive', compareData.sentiment_delta.positive],
                                        ['Neutral', compareData.sentiment_delta.neutral],
                                        ['Negative', compareData.sentiment_delta.negative],
                                    ] as const
                                ).map(([label, value]) => {
                                    const tone = buildCompareTone(value);

                                    return (
                                        <Tag
                                            key={label}
                                            className="hud-chip"
                                            style={{
                                                margin: 0,
                                                borderRadius: 999,
                                                padding: '6px 12px',
                                                border: tone.border,
                                                background: tone.background,
                                                color: tone.color,
                                                fontWeight: 700,
                                            }}
                                        >
                                            <RiseOutlined /> {label} {tone.prefix}{value}{env.mockMode ? ' pp' : ''}
                                        </Tag>
                                    );
                                })}
                            </Space>

                            {compareData.issues.length ? (
                                <div style={{display: 'flex', flexWrap: 'wrap', gap: 10}}>
                                    {compareData.issues.map((issue) => (
                                        <Tag
                                            key={`${issue.label}-${issue.change}`}
                                            className="hud-chip"
                                            style={{
                                                margin: 0,
                                                borderRadius: 999,
                                                padding: '6px 12px',
                                                border: '1px solid rgba(255,122,24,0.18)',
                                                background: 'var(--workspace-accent-wash)',
                                                color: 'var(--workspace-amber)',
                                            }}
                                        >
                                            {issue.label}: {issue.change}
                                        </Tag>
                                    ))}
                                </div>
                            ) : null}
                        </Space>
                    ) : null}
                </div>
            </Space>
        </SectionCard>
    );
}

export default AdvancedInsightsPanel;
