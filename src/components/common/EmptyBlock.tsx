import {FileTextOutlined} from '@ant-design/icons';

type EmptyBlockProps = {
    title: string;
    description: string;
};

function EmptyBlock({title, description}: EmptyBlockProps) {
    return (
        <section className="workspace-panel report-empty" aria-labelledby="empty-report-title">
            <span className="workspace-section-icon"><FileTextOutlined /></span>
            <div>
                <h2 id="empty-report-title">{title}</h2>
                <p>{description}</p>
            </div>
        </section>
    );
}

export default EmptyBlock;
