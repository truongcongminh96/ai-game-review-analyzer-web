import {LoadingOutlined} from '@ant-design/icons';
import type {AnalyzeQueueDebug, AnalyzeRunDebug} from '../../types/analyze';

type LoadingBlockProps = {
    description?: string;
    progressPercent?: number | null;
    queueDebug?: AnalyzeQueueDebug;
    debug?: AnalyzeRunDebug;
};

function LoadingBlock({description, progressPercent, queueDebug, debug}: LoadingBlockProps) {
    return (
        <section className="workspace-panel report-loading" role="status">
            <span className="workspace-section-icon"><LoadingOutlined spin /></span>
            <div>
                <h2>{description ? 'Analyzing player feedback' : 'Loading…'}</h2>
                {description ? <p>{description}</p> : null}
                {typeof progressPercent === 'number' ? (
                    <progress aria-label="Analysis progress" value={progressPercent} max={100} />
                ) : null}
                {debug ? (
                    <p>{debug.batch_count} batches{debug.batch_sizes?.length ? ` · ${debug.batch_sizes.join(' / ')} reviews per batch` : ''}</p>
                ) : queueDebug ? (
                    <p>Estimated {queueDebug.estimated_batch_count} batches · {queueDebug.estimated_review_fetch_pages} Steam pages</p>
                ) : null}
            </div>
        </section>
    );
}

export default LoadingBlock;
