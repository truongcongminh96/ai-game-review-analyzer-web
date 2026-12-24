import {FolderOpenOutlined} from '@ant-design/icons';
import {Collapse, Space, Tag, Typography} from 'antd';
import HudOverlay from '../motion/HudOverlay';
import {backendRepoTree, sourceSections} from '../../data/sourceFiles';

const {Paragraph, Text} = Typography;

function RepoStructure() {
    return (
        <div
            className="repo-structure hud-shell hud-angled-shell"
            style={{
                background: 'var(--workspace-surface)',
                border: '1px solid var(--workspace-border)',
                borderRadius: 20,
                padding: 24,
                boxShadow: '0 18px 48px rgba(2,6,23,0.18)',
            }}
        >
            <HudOverlay scanDelay={1.15} />
            <Space orientation="vertical" size={20} style={{width: '100%'}}>
                <div className="hud-divider">
                    <div className="ui-title-row">
                        <span className="ui-icon-badge ui-icon-badge-hot">
                            <FolderOpenOutlined />
                        </span>
                        <div className="ui-title-stack">
                            <span className="ui-kicker">Deep Dive</span>
                            <h3
                                className="ui-title-tight"
                                style={{
                                    margin: 0,
                                    color: 'var(--workspace-ink)',
                                    fontSize: 22,
                                    fontWeight: 700,
                                }}
                            >
                                Full Repository Reference
                            </h3>
                        </div>
                    </div>

                    <Paragraph
                        className="ui-copy-muted"
                        style={{
                            margin: '10px 0 0',
                            color: 'var(--workspace-muted)',
                            maxWidth: 920,
                        }}
                    >
                        The main review flow above is the primary reading experience. This section is
                        kept as a compact deep-dive for anyone who wants the full repository tree and
                        a quick checklist of the covered layers.
                    </Paragraph>
                </div>

                <Space wrap size={[8, 8]}>
                    {sourceSections.map((section) => (
                        <Tag
                            className="hud-chip"
                            key={section.key}
                            style={{
                                margin: 0,
                                borderRadius: 999,
                                padding: '4px 10px',
                                border: '1px solid rgba(163,66,47,0.20)',
                                background: 'rgba(163,66,47,0.10)',
                                color: 'var(--workspace-accent)',
                            }}
                        >
                            {section.badge}: {section.title}
                        </Tag>
                    ))}
                </Space>

                <Collapse
                    ghost
                    items={[
                        {
                            key: 'repo-tree',
                            label: (
                                <Text style={{color: 'var(--workspace-ink)', fontWeight: 600}}>
                                    Open full repository tree
                                </Text>
                            ),
                            children: (
                                <div
                                    className="hud-panel hud-angled-panel"
                                    style={{
                                        padding: 18,
                                        borderRadius: 18,
                                        border: '1px solid var(--workspace-border)',
                                        background: 'var(--workspace-wash)',
                                    }}
                                >
                                    <pre
                                        style={{
                                            margin: 0,
                                            color: 'var(--workspace-muted)',
                                            fontSize: 14,
                                            lineHeight: 1.8,
                                            overflowX: 'auto',
                                            fontFamily:
                                                'ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, monospace',
                                        }}
                                    >
                                        {backendRepoTree}
                                    </pre>
                                </div>
                            ),
                            style: {
                                borderRadius: 18,
                                background: 'var(--workspace-wash)',
                                border: '1px solid var(--workspace-border)',
                            },
                        },
                    ]}
                />
            </Space>
        </div>
    );
}

export default RepoStructure;
