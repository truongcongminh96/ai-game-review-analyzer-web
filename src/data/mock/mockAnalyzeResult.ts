import type {
    AnalysisMode,
    AnalyzeApiResponse,
    AnalyzeCompareResponse,
    AnalyzeEvidenceItem,
    AnalyzeEvidenceResponse,
    AnalyzeGameHistory,
    AnalyzeInsightItem,
    AnalyzeInsightKind,
    AnalyzeRunDetail,
    SentimentBreakdown,
} from '../../types/analyze';
import {mapSentiment} from '../../utils/resultMapper';
import {mockGames} from './mockGames';
import {profiles} from './profiles';

export type DemoReview = AnalyzeEvidenceItem & {
    review_text: string;
    reviewed_at: string;
    findingQuotes: Record<string, string>;
    sentiment: keyof SentimentBreakdown;
    topics: string[];
};

const impressions = [
    'That stuck with me all weekend.',
    'This was the part I mentioned to my friends.',
    'I wrote that down after my second session.',
    'It stood out even on a replay.',
    'I noticed it most on a longer run.',
];

function createReviews(appId: string): DemoReview[] {
    const {themes, positive, neutral} = profiles[appId];
    return Array.from({length: 100}, (_, index) => {
        // Cycle through distinct pairs of themes and a different closing line every 20 reviews.
        const first = themes[index % themes.length];
        const offset = 1 + Math.floor(index / themes.length) % (themes.length - 1);
        const secondaryIndex = (index + offset) % themes.length;
        const second = themes[secondaryIndex];
        // Each game has a reproducible mix at 100 reviews, spread across smaller samples.
        const score = (index * 37 + 7) % 100;
        const sentiment = score < positive ? 'positive' : score < positive + neutral ? 'neutral' : 'negative';
        const playtime = 2 + index * 19 % 178;
        // Single-topic posts become more common for the less frequent secondary themes.
        const singleTopic = sentiment === 'positive' && (index * 17 + positive) % 11 < secondaryIndex;
        const firstIsPositive = sentiment !== 'negative';
        const secondIsPositive = sentiment === 'positive' && index % 4 !== 0;
        const opening = firstIsPositive ? first.positive : first.negative;
        const detail = secondIsPositive ? second.positive : second.negative;
        const findingQuotes: Record<string, string> = {
            [first.topic]: opening,
            [firstIsPositive ? first.praise : first.issue]: opening,
        };
        if (!singleTopic) {
            findingQuotes[second.topic] = detail;
            findingQuotes[secondIsPositive ? second.praise : second.issue] = detail;
        }
        const closing = impressions[(Math.floor(index / 20) + index) % impressions.length];
        const reviewText = singleTopic
            ? `After ${playtime} hours, this is my highlight. ${opening}`
            : [opening, detail, closing].join(' ');

        return {
            review_id: `${appId}-${index + 1}`,
            sentiment,
            topics: singleTopic ? [first.topic] : [first.topic, second.topic],
            findingQuotes,
            quote: opening,
            review_text: reviewText,
            voted_up: sentiment === 'positive' || (sentiment === 'neutral' && index % 2 === 0),
            language: 'english',
            helpful_votes: index * 13 % 61,
            funny_votes: index % 7,
            playtime_hours: playtime,
            reviewed_at: new Date(Date.UTC(2026, 2, 31 - index)).toISOString(),
        };
    });
}

const catalog = new Map(mockGames.map(game => [game.appId, createReviews(game.appId)]));

export function getDemoReviews(appId: string, limit: number, offset = 0) {
    const reviews = catalog.get(appId);
    if (!reviews) {
        throw new Error('Choose one of the six sample games to run the demo.');
    }
    if (!Number.isInteger(limit) || limit < 5 || limit > 100) {
        throw new Error('Choose a whole number from 5 to 100 reviews.');
    }

    if (!Number.isInteger(offset) || offset < 0 || offset + limit > reviews.length) {
        throw new Error('Unknown demo sample.');
    }
    return reviews.slice(offset, offset + limit);
}

function counts(reviews: DemoReview[]) {
    const totals = {positive: 0, neutral: 0, negative: 0};
    for (const review of reviews) {
        totals[review.sentiment]++;
    }
    return totals;
}

export function matchesFinding(review: DemoReview, kind: AnalyzeInsightKind, label: string) {
    return kind === 'topic' ? review.topics.includes(label) : Object.hasOwn(review.findingQuotes, label);
}

function evidenceFor(review: DemoReview, label: string): AnalyzeEvidenceItem {
    return {...review, quote: review.findingQuotes[label]};
}

export function findings(appId: string, reviews: DemoReview[], kind: AnalyzeInsightKind) {
    const items: AnalyzeInsightItem[] = [];
    for (const theme of profiles[appId].themes) {
        const label = theme[kind];
        const matches = reviews.filter(review => matchesFinding(review, kind, label));
        if (!matches.length) continue;

        items.push({
            id: `${kind}-${theme.topic}`,
            kind,
            label,
            summary: kind === 'topic' ? `${matches.length} of ${reviews.length} reviews discuss this topic.`
                : kind === 'praise' ? theme.positive : theme.negative,
            confidence: matches.length / reviews.length,
            evidence_count: matches.length,
            sample_evidence: matches.slice(0, 3).map(review => evidenceFor(review, label)),
        });
    }
    return items.sort((a, b) => b.evidence_count - a.evidence_count);
}

type DemoReport = AnalyzeRunDetail & {
    requested_at: string;
    overview: {review_count: number; sentiment: SentimentBreakdown; summary: string};
};

export function getDemoReport(appId: string, limit: number, offset = 0): DemoReport {
    const reviews = getDemoReviews(appId, limit, offset);
    const game = mockGames.find(game => game.appId === appId);
    if (!game) {
        throw new Error('Unknown demo game.');
    }
    const sentiment = counts(reviews);
    const praises = findings(appId, reviews, 'praise');
    const issues = findings(appId, reviews, 'issue');
    const topics = findings(appId, reviews, 'topic');
    const summary = [
        `${sentiment.positive} of ${limit} sample reviews are positive about ${game.label}.`,
        praises.length ? `A frequent highlight is ${praises[0].label.toLowerCase()}.` : '',
        issues.length ? `The most common complaint is ${issues[0].label.toLowerCase()}.` : '',
    ].filter(Boolean).join(' ');

    return {
        run_id: `${appId}-${limit}-${offset}`,
        status: 'success',
        current_stage: 'completed',
        progress_percent: 100,
        requested_at: reviews[0].reviewed_at,
        game: {app_id: appId, title: game.label, genre: game.genre, release_year: game.releaseYear},
        overview: {review_count: reviews.length, sentiment, summary},
        praises,
        issues,
        topics,
    };
}

export function getMockAnalyzeApiResponse(
    appId: string,
    mode: AnalysisMode = 'standard',
    limit = 50
): AnalyzeApiResponse {
    const report = getDemoReport(appId, limit);
    if (mode === 'advanced') return report;

    return {
        gameTitle: report.game.title,
        ...report.overview,
        praises: report.praises,
        issues: report.issues,
        topics: report.topics,
    };
}

function parseRun(runId: string): [string, number, number] {
    const [appId, limit, offset] = runId.split('-');
    if (runId !== [appId, Number(limit), Number(offset)].join('-')) {
        throw new Error('Unknown demo sample.');
    }
    return [appId, Number(limit), Number(offset)];
}

function resolveRun(runId: string) {
    const [appId, limit, offset] = parseRun(runId);
    return getDemoReport(appId, limit, offset);
}

export function getMockAnalysisRunEvidence(
    runId: string,
    kind: AnalyzeInsightKind,
    label: string
): AnalyzeEvidenceResponse {
    const reviews = getDemoReviews(...parseRun(runId));
    const items = reviews
        .filter(review => matchesFinding(review, kind, label))
        .map(review => evidenceFor(review, label));
    return {run_id: runId, kind, label, total: items.length, items};
}

export function getMockGameHistory(appId: string, limit = 10): AnalyzeGameHistory {
    const reports = [50, 25, 0].map(offset => getDemoReport(appId, 50, offset));
    return {
        game: reports[0].game,
        items: reports.slice(0, limit).map(report => ({
            run_id: report.run_id,
            requested_at: report.requested_at,
            review_count: report.overview.review_count,
            sentiment: report.overview.sentiment,
            summary: report.overview.summary,
        })),
    };
}

export function getMockCompareAnalysisRuns(runA: string, runB: string): AnalyzeCompareResponse {
    const left = resolveRun(runA);
    const right = resolveRun(runB);
    const reference = mapSentiment(left);
    const selected = mapSentiment(right);
    const delta = (key: keyof SentimentBreakdown) => selected[key] - reference[key];

    return {
        run_a: {run_id: runA, label: 'Reference'},
        run_b: {run_id: runB, label: 'Selected'},
        summary: `Percentage point change from the ${left.overview.review_count}-review demo sample to the selected ${right.overview.review_count}-review sample.`,
        sentiment_delta: {positive: delta('positive'), neutral: delta('neutral'), negative: delta('negative')},
        issues: [],
    };
}
