import {WarningOutlined} from '@ant-design/icons';

type ErrorBlockProps = {
    message: string;
};

function ErrorBlock({message}: ErrorBlockProps) {
    return (
        <div className="workspace-panel analysis-error" role="alert">
            <WarningOutlined aria-hidden="true" />
            <div><strong>Analysis failed</strong><p>{message}</p></div>
        </div>
    );
}

export default ErrorBlock;
