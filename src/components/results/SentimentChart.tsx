import {BarChartOutlined} from '@ant-design/icons';
import type {SentimentBreakdown} from '../../types/analyze';
import SectionCard from '../common/SectionCard';

type SentimentChartProps = {
    sentiment: SentimentBreakdown;
    onFilter?: (tone: keyof SentimentBreakdown) => void;
};

const segments = [
    {key: 'positive', label: 'Positive'},
    {key: 'neutral', label: 'Neutral'},
    {key: 'negative', label: 'Negative'},
] as const;

function SentimentChart({sentiment, onFilter}: SentimentChartProps) {
    return (
        <SectionCard title="Sentiment breakdown" icon={<BarChartOutlined />} iconTone="cyan">
            <ul className="report-sentiment">
                {segments.map(({key, label}) => (
                    <li className={`report-sentiment-${key}`} key={key}>
                        {onFilter ? (
                            <button type="button" onClick={() => onFilter(key)}>{label}</button>
                        ) : <span>{label}</span>}
                        <div className="report-sentiment-track" aria-hidden="true">
                            <span style={{width: `${Math.max(0, Math.min(100, sentiment[key]))}%`}} />
                        </div>
                        <strong>{sentiment[key]}%</strong>
                    </li>
                ))}
            </ul>
        </SectionCard>
    );
}

export default SentimentChart;
