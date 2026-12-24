import type {GameOption} from '../../types/game';
import {hasMockAnalysis} from './mockAnalyzeResult';

export const mockGames: GameOption[] = [
    {
        appId: '1245620',
        value: 'Elden Ring',
        label: 'Elden Ring',
        genre: 'Action RPG',
        releaseYear: 2022,
    },
    {
        appId: '1091500',
        value: 'Cyberpunk 2077',
        label: 'Cyberpunk 2077',
        genre: 'Open World RPG',
        releaseYear: 2020,
    },
    {
        appId: '1086940',
        value: "Baldur's Gate 3",
        label: "Baldur's Gate 3",
        genre: 'CRPG',
        releaseYear: 2023,
    },
    {
        appId: '1145360',
        value: 'Hades',
        label: 'Hades',
        genre: 'Roguelike',
        releaseYear: 2020,
    },
    {
        appId: '553850',
        value: 'HELLDIVERS 2',
        label: 'HELLDIVERS 2',
        genre: 'Co-op Shooter',
        releaseYear: 2024,
    },
    {
        appId: '367520',
        value: 'Hollow Knight',
        label: 'Hollow Knight',
        genre: 'Metroidvania',
        releaseYear: 2017,
    },
];

export const demoGames = mockGames.filter(({appId}) => hasMockAnalysis(appId));
