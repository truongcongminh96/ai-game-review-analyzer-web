import {motion, useReducedMotion} from 'framer-motion';
import type {CSSProperties, ReactNode} from 'react';
import {revealVariant} from '../../motion/animations';

type MotionRevealProps = {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
    delay?: number;
    y?: number;
    blur?: number;
    amount?: number;
    once?: boolean;
    trigger?: 'view' | 'mount';
};

export function MotionReveal({
    children,
    className,
    style,
    delay = 0,
    y = 28,
    blur = 10,
    amount = 0.18,
    once = true,
    trigger = 'view',
}: MotionRevealProps) {
    const reduceMotion = useReducedMotion();

    if (reduceMotion) {
        return (
            <div className={className} style={style}>
                {children}
            </div>
        );
    }

    return (
        <motion.div
            className={className}
            style={style}
            initial="hidden"
            animate={trigger === 'mount' ? 'visible' : undefined}
            whileInView={trigger === 'view' ? 'visible' : undefined}
            viewport={trigger === 'view' ? {once, amount} : undefined}
            variants={revealVariant(delay, y, blur)}
        >
            {children}
        </motion.div>
    );
}
