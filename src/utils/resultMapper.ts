import type {
    AnalysisMode,
    AdvancedAnalyzeResult,
    AnalyzeApiResponse,
    AnalyzeInsightItem,
    AnalyzeRunDetail,
    AnalyzeResult,
    StandardAnalyzeResult,
} from '../types/analyze';
import {
    DEFAULT_COMMON_COMPLAINTS,
    DEFAULT_GAME_QUERY,
    DEFAULT_PRAISED_FEATURES,
    DEFAULT_SENTIMENT,
    DEFAULT_SUMMARY,
} from './constants';

const isInsightItem = (value: unknown): value is AnalyzeInsightItem => {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    return typeof (value as {label?: unknown}).label === 'string';
};

const isAdvancedRunDetail = (
    report: AnalyzeApiResponse | null | undefined
): report is AnalyzeRunDetail =>
    Boolean(
        report?.run_id &&
            report?.game?.app_id &&
            report?.overview &&
            Array.isArray(report?.praises) &&
            Array.isArray(report?.issues) &&
            Array.isArray(report?.topics)
    );

const sanitizeLabelList = (
    value: string[] | AnalyzeInsightItem[] | undefined,
    fallback: string[]
) => {
    if (!Array.isArray(value)) {
        return fallback;
    }

    const seen = new Set<string>();
    const normalizedItems = value
        .map((item) => {
            if (typeof item === 'string') {
                return item.trim();
            }

            if (isInsightItem(item)) {
                return item.label.trim();
            }

            return '';
        })
        .filter((item): item is string => {
            if (!item) {
                return false;
            }

            const key = item.toLowerCase();
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });

    return normalizedItems.length > 0 ? normalizedItems : fallback;
};

const slugify = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

const coerceInsightItems = (
    value: AnalyzeInsightItem[] | string[] | undefined,
    kind: AnalyzeInsightItem['kind']
) => {
    if (!Array.isArray(value)) {
        return [] as AnalyzeInsightItem[];
    }

    const seen = new Set<string>();
    const result: AnalyzeInsightItem[] = [];

    value.forEach((item, index) => {
        const normalizedItem =
            typeof item === 'string'
                ? {
                      id: `${kind}-${slugify(item) || index + 1}`,
                      kind,
                      label: item.trim(),
                      summary: item.trim(),
                      confidence: 0.5,
                      evidence_count: 0,
                  }
                : isInsightItem(item)
                  ? {
                        ...item,
                        kind,
                        label: item.label.trim(),
                        summary: item.summary.trim() || item.label.trim(),
                    }
                  : null;

        if (!normalizedItem?.label) {
            return;
        }

        const key = normalizedItem.label.toLowerCase();
        if (seen.has(key)) {
            return;
        }
        seen.add(key);
        result.push(normalizedItem);
    });

    return result;
};

export const normalizePercent = (value: number | undefined, fallback: number) => {
    if (typeof value !== 'number' || Number.isNaN(value)) {
        return fallback;
    }

    const scaledValue = value <= 1 ? value * 100 : value;

    return Math.max(0, Math.min(100, Math.round(scaledValue)));
};

const resolveReviewCount = (payload: AnalyzeApiResponse | null | undefined) => {
    if (
        typeof payload?.overview?.review_count === 'number' &&
        !Number.isNaN(payload.overview.review_count)
    ) {
        return payload.overview.review_count;
    }

    if (typeof payload?.review_count === 'number' && !Number.isNaN(payload.review_count)) {
        return payload.review_count;
    }

    return undefined;
};

const resolveSentimentValue = (
    payload: AnalyzeApiResponse | null | undefined,
    key: keyof StandardAnalyzeResult['sentiment']
) => payload?.overview?.sentiment?.[key] ?? payload?.sentiment?.[key];

const normalizeSentimentFromCounts = (
    value: number | undefined,
    reviewCount: number | undefined,
    fallback: number
) => {
    if (
        typeof value !== 'number' ||
        Number.isNaN(value) ||
        typeof reviewCount !== 'number' ||
        Number.isNaN(reviewCount) ||
        reviewCount <= 0
    ) {
        return fallback;
    }

    return Math.max(0, Math.min(100, Math.round((value / reviewCount) * 100)));
};

export const mapSentiment = (payload: AnalyzeApiResponse | null | undefined) => {
    const reviewCount = resolveReviewCount(payload);

    if (typeof reviewCount === 'number' && reviewCount > 0) {
        const keys = ['positive', 'neutral', 'negative'] as const;
        const counts = keys.map(key => resolveSentimentValue(payload, key));
        if (counts.every(value => value != null && Number.isInteger(value) && value >= 0)
            && counts.reduce<number>((sum, value) => sum + (value ?? 0), 0) === reviewCount) {
            // Assign rounding leftovers to the largest remainders so the chart totals 100%.
            const shares = keys.map((key, index) => ({
                key,
                percent: Math.floor(100 * counts[index]! / reviewCount),
                remainder: (100 * counts[index]!) % reviewCount,
            }));
            const remaining = 100 - shares.reduce((sum, share) => sum + share.percent, 0);
            shares.sort((a, b) => b.remainder - a.remainder);
            const percentages = {...DEFAULT_SENTIMENT};
            shares.forEach(({key, percent}, index) => {
                percentages[key] = percent + (index < remaining ? 1 : 0);
            });
            return percentages;
        }

        return {
            positive: normalizeSentimentFromCounts(
                resolveSentimentValue(payload, 'positive'),
                reviewCount,
                DEFAULT_SENTIMENT.positive
            ),
            neutral: normalizeSentimentFromCounts(
                resolveSentimentValue(payload, 'neutral'),
                reviewCount,
                DEFAULT_SENTIMENT.neutral
            ),
            negative: normalizeSentimentFromCounts(
                resolveSentimentValue(payload, 'negative'),
                reviewCount,
                DEFAULT_SENTIMENT.negative
            ),
        };
    }

    return {
        positive: normalizePercent(resolveSentimentValue(payload, 'positive'), DEFAULT_SENTIMENT.positive),
        neutral: normalizePercent(resolveSentimentValue(payload, 'neutral'), DEFAULT_SENTIMENT.neutral),
        negative: normalizePercent(resolveSentimentValue(payload, 'negative'), DEFAULT_SENTIMENT.negative),
    };
};

const mapCommonFields = (
    payload: AnalyzeApiResponse | null | undefined,
    fallbackGameTitle: string
) => ({
    gameTitle: payload?.game?.title ?? payload?.gameTitle ?? payload?.game_title ?? fallbackGameTitle,
    summary: payload?.overview?.summary ?? payload?.summary ?? payload?.aiSummary ?? DEFAULT_SUMMARY,
    sentiment: mapSentiment(payload),
});

const mapStandardAnalyzeResult = (
    payload: AnalyzeApiResponse | null | undefined,
    fallbackGameTitle: string
): StandardAnalyzeResult => ({
    mode: 'standard',
    ...mapCommonFields(payload, fallbackGameTitle),
    praisedFeatures: sanitizeLabelList(
        payload?.praises ?? payload?.praisedFeatures ?? payload?.praised_features,
        DEFAULT_PRAISED_FEATURES
    ),
    commonComplaints: sanitizeLabelList(
        payload?.issues ?? payload?.commonComplaints ?? payload?.common_complaints ?? payload?.common_issues,
        DEFAULT_COMMON_COMPLAINTS
    ),
    topics: sanitizeLabelList(payload?.topics, []),
});

const mapAdvancedAnalyzeResult = (
    payload: AnalyzeApiResponse | null | undefined,
    fallbackGameTitle: string
): AdvancedAnalyzeResult => {
    const report = isAdvancedRunDetail(payload) ? payload : null;

    return {
        mode: 'advanced',
        ...mapCommonFields(payload, fallbackGameTitle),
        runId: report?.run_id,
        reviewCount: report?.overview?.review_count,
        praises: coerceInsightItems(
            report?.praises ?? payload?.praisedFeatures ?? payload?.praised_features,
            'praise'
        ),
        issues: coerceInsightItems(
            report?.issues ?? payload?.commonComplaints ?? payload?.common_complaints ?? payload?.common_issues,
            'issue'
        ),
        topics: coerceInsightItems(report?.topics ?? payload?.topics, 'topic'),
        report,
    };
};

export const mapAnalyzeResult = (
    payload: AnalyzeApiResponse | null | undefined,
    fallbackGameTitle = DEFAULT_GAME_QUERY,
    mode: AnalysisMode = 'standard'
): AnalyzeResult =>
    mode === 'advanced'
        ? mapAdvancedAnalyzeResult(payload, fallbackGameTitle)
        : mapStandardAnalyzeResult(payload, fallbackGameTitle);
