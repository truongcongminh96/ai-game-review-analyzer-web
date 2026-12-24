import {TagsOutlined} from '@ant-design/icons';
import type {StandardAnalyzeResult} from '../../types/analyze';
import SectionCard from '../common/SectionCard';
import InsightList from './InsightList';

type StandardResultViewProps = {
    result: StandardAnalyzeResult;
};

function StandardResultView({result}: StandardResultViewProps) {
    return (
        <>
            <SectionCard title="Key topics" icon={<TagsOutlined />} iconTone="hot">
                {result.topics.length ? (
                    <ul className="report-topics">
                        {result.topics.map((topic, index) => <li key={`${topic}-${index}`}>{topic}</li>)}
                    </ul>
                ) : <p className="report-muted">No topics available.</p>}
            </SectionCard>
            <div className="report-overview">
                <InsightList title="What players loved" items={result.praisedFeatures} variant="love" />
                <InsightList title="Common complaints" items={result.commonComplaints} variant="complaint" />
            </div>
        </>
    );
}

export default StandardResultView;
