import {Button} from 'antd';
import {ArrowRightOutlined} from '@ant-design/icons';
import type {AnalysisMode} from '../../types/analyze';

type AnalyzeButtonProps = {
    loading: boolean;
    mode: AnalysisMode;
};

function AnalyzeButton({loading, mode}: AnalyzeButtonProps) {
    return (
        <Button
            className="analysis-submit"
            type="primary"
            size="large"
            loading={loading}
            htmlType="submit"
        >
            {mode === 'advanced' ? 'Run advanced analysis' : 'Run analysis'}
            {!loading ? <ArrowRightOutlined aria-hidden="true" /> : null}
        </Button>
    );
}

export default AnalyzeButton;
