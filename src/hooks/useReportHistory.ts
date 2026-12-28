import {useState} from 'react';
import {mockGames} from '../data/mock/mockGames';
import type {AnalysisMode} from '../types/analyze';
import type {GameOption} from '../types/game';

export type Sample = {
    game: GameOption;
    reviewLimit: number;
    mode: AnalysisMode;
};

export type SavedRun = Sample & {savedAt: number};
export type Pair = [Sample, Sample];

const key = 'review-lab:demo-history:v1';
const capacity = 30;

function loadRuns(): SavedRun[] {
    try {
        const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
        if (!Array.isArray(saved)) return [];

        return saved.slice(0, capacity).flatMap(entry => {
            const game = mockGames.find(game => game.appId === entry?.appId);
            if (!game || !Number.isInteger(entry.limit) || entry.limit < 5 || entry.limit > 100 ||
                !['advanced', 'standard'].includes(entry.mode) || !Number.isFinite(new Date(entry.savedAt).getTime()) ||
                !Number.isInteger(entry.savedAt)) {
                return [];
            }
            return [{game, reviewLimit: entry.limit, mode: entry.mode, savedAt: entry.savedAt}];
        });
    } catch {
        return [];
    }
}

export function useReportHistory() {
    const [runs, setRuns] = useState(loadRuns);
    const [temporary, setTemporary] = useState(false);

    function persist(next: SavedRun[]) {
        setRuns(next);
        try {
            const entries = next.map(({game, reviewLimit, mode, savedAt}) => ({
                appId: game.appId, limit: reviewLimit, mode, savedAt,
            }));
            localStorage.setItem(key, JSON.stringify(entries));
            setTemporary(false);
        } catch {
            setTemporary(true);
        }
    }

    const record = (sample: Sample) => {
        const savedAt = Math.max(Date.now(), (runs[0]?.savedAt ?? 0) + 1);
        persist([{...sample, savedAt}, ...runs].slice(0, capacity));
    };

    const remove = (savedAt: number) => persist(runs.filter(run => run.savedAt !== savedAt));

    return {runs, temporary, record, remove};
}
