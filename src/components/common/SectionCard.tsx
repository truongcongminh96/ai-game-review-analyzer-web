import {Card} from 'antd';
import type {ReactNode} from 'react';

type SectionCardProps = {
    title: ReactNode;
    children: ReactNode;
    extra?: ReactNode;
    icon?: ReactNode;
    iconTone?: 'ember' | 'cyan' | 'hot' | 'violet';
    className?: string;
};

function SectionCard({title, children, extra, icon, iconTone, className}: SectionCardProps) {
    return (
        <Card
            className={`workspace-panel workspace-report-card${className ? ` ${className}` : ''}`}
            title={
                <div className="workspace-panel-heading">
                    {icon ? <span className={`workspace-section-icon${iconTone ? ` workspace-icon-${iconTone}` : ''}`}>{icon}</span> : null}
                    {typeof title === 'string' ? <h3>{title}</h3> : title}
                </div>
            }
            extra={extra}
        >
            {children}
        </Card>
    );
}

export default SectionCard;
