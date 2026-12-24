import {FileTextOutlined} from '@ant-design/icons';
import SectionCard from '../common/SectionCard';

type SummaryPanelProps = {
    summary: string;
};

function SummaryPanel({summary}: SummaryPanelProps) {
    return (
        <SectionCard title="Review summary" icon={<FileTextOutlined />}>
            <p className="report-summary">{summary}</p>
        </SectionCard>
    );
}

export default SummaryPanel;
