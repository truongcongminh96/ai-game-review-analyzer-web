import {Button} from 'antd';
import {ArrowRightOutlined} from '@ant-design/icons';
import type {AnalysisMode} from '../../types/analyze';

type AnalyzeButtonProps = {
    loading: boolean;
    mode: AnalysisMode;
    onClick: () => void | Promise<void>;
};

function AnalyzeButton({loading, mode, onClick}: AnalyzeButtonProps) {
    return (
        <Button
            className="analysis-submit"
            type="primary"
            size="large"
            loading={loading}
            onClick={onClick}
        >
            {mode === 'advanced' ? 'Run advanced analysis' : 'Run analysis'}
            {!loading ? <ArrowRightOutlined aria-hidden="true" /> : null}
        </Button>
    );
}

export default AnalyzeButton;
