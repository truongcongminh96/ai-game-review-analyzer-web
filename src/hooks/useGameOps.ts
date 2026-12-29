import {useState} from 'react';
import {checks, servers, type Server} from '../data/mock/gameOps';

const storageKey = 'review-lab:game-ops:v1';

function initialRun(server: Server) {
    return {
        ticket: 0,
        title: server.event,
        time: '20:00',
        reward: server.reward,
        checked: checks.map(() => false),
        stage: 'draft' as 'draft' | 'live' | 'ended',
        round: 0,
        player: 'new' as 'new' | 'registered' | 'claimed',
        giftIndex: 0,
    };
}

export type EventRun = ReturnType<typeof initialRun>;

function loadRun(server: Server): EventRun {
    try {
        const run = JSON.parse(localStorage.getItem(storageKey + server.id) ?? 'null');
        if (run && ['draft', 'live', 'ended'].includes(run.stage) &&
            [0, 1, 2, 3].includes(run.ticket) && Number.isInteger(run.round) &&
            run.round >= 0 && run.round <= server.players.length &&
            [run.title, run.time, run.reward].every(value => typeof value === 'string') &&
            Array.isArray(run.checked) && run.checked.length === checks.length &&
            run.checked.every((value: unknown) => typeof value === 'boolean')) {
            const player = ['registered', 'claimed'].includes(run.player) ? run.player : 'new';
            return {...run, player, giftIndex: Number.isInteger(run.giftIndex) ? run.giftIndex : 0};
        }
    } catch {
        // Fall back to a fresh scenario when storage is unavailable.
    }
    return initialRun(server);
}

export function useGameOps() {
    const [server, setServer] = useState(() => {
        try {
            return servers.find(item => item.id === localStorage.getItem(storageKey)) ?? servers[0];
        } catch {
            return servers[0];
        }
    });
    const [runs, setRuns] = useState<Record<string, EventRun>>(() =>
        Object.fromEntries(servers.map(item => [item.id, loadRun(item)]))
    );
    const [temporary, setTemporary] = useState(false);
    const run = runs[server.id];

    function selectServer(next: Server) {
        setServer(next);
        try {
            localStorage.setItem(storageKey, next.id);
        } catch {
            setTemporary(true);
        }
    }

    function update(changes: Partial<EventRun>) {
        const next = {...run, ...changes};
        setRuns({...runs, [server.id]: next});
        try {
            localStorage.setItem(storageKey + server.id, JSON.stringify(next));
        } catch {
            setTemporary(true);
        }
    }

    return {server, selectServer, run, update, temporary, reset: () => update(initialRun(server))};
}
