import type {Transition, Variants} from 'framer-motion';

const motionEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const hoverLiftTransition: Transition = {
    duration: 0.24,
    ease: motionEase,
};

export function revealVariant(delay = 0, y = 28, blur = 10): Variants {
    return {
        hidden: {
            opacity: 0,
            y,
            filter: `blur(${blur}px)`,
        },
        visible: {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            transition: {
                duration: 0.56,
                delay,
                ease: motionEase,
            },
        },
    };
}
