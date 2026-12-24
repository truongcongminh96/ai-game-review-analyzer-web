import {BulbOutlined, EyeOutlined, RadarChartOutlined, WarningOutlined} from '@ant-design/icons';
import {Tooltip} from 'antd';
import type {AnalyzeInsightItem, AnalyzeInsightKind} from '../../types/analyze';
import SectionCard from '../common/SectionCard';
import EvidenceTooltipContent from './EvidenceTooltipContent';

type StructuredInsightListProps = {
    title: string;
    items: AnalyzeInsightItem[];
    variant: AnalyzeInsightKind;
    onSelectInsight?: (item: AnalyzeInsightItem) => void;
};

const variants = {
    praise: {icon: BulbOutlined, tone: 'cyan'},
    issue: {icon: WarningOutlined, tone: 'ember'},
    topic: {icon: RadarChartOutlined, tone: 'hot'},
} as const;

function StructuredInsightList({title, items, variant, onSelectInsight}: StructuredInsightListProps) {
    const {icon: Icon, tone} = variants[variant];

    return (
        <SectionCard title={title} icon={<Icon />} iconTone={tone}>
            {items.length ? (
                <ul className="advanced-insights">
                    {items.slice(0, 4).map((item) => {
                        const canInspect = Boolean(onSelectInsight) && item.evidence_count > 0;
                        const details = (
                            <>
                                <strong>{item.label}</strong>
                                <span className="advanced-insight-summary">{item.summary}</span>
                                <span className="advanced-insight-metadata">
                                    <span>{Math.round(item.confidence * 100)}% confidence</span>
                                    {typeof item.severity === 'number' ? <span>Severity {item.severity}/5</span> : null}
                                    <span>{item.evidence_count} {item.evidence_count === 1 ? 'review' : 'reviews'}</span>
                                </span>
                            </>
                        );

                        return (
                            <li key={item.id}>
                                {canInspect ? (
                                    <Tooltip
                                        title={<EvidenceTooltipContent evidenceCount={item.evidence_count} kind={variant} />}
                                        overlayClassName={`result-evidence-tooltip result-evidence-tooltip-${variant}`}
                                        mouseEnterDelay={0.2}
                                    >
                                        <button
                                            className="advanced-insight"
                                            type="button"
                                            aria-label={`Open full evidence for ${item.label}`}
                                            onClick={() => onSelectInsight?.(item)}
                                        >
                                            {details}
                                            <span className="advanced-insight-link"><EyeOutlined /> View evidence</span>
                                        </button>
                                    </Tooltip>
                                ) : <div className="advanced-insight">{details}</div>}
                            </li>
                        );
                    })}
                </ul>
            ) : <p className="report-muted">No findings in this sample.</p>}
        </SectionCard>
    );
}

export default StructuredInsightList;
