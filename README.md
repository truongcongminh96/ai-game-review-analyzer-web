# AI Game Review Analyzer Web

A React + TypeScript frontend for exploring Steam game review insights with AI.

The app lets users:
- search a Steam title from a curated mock list
- submit a Steam `appId` and review limit for analysis
- filter simulated reviews by topic, sentiment and review text
- view structured insight results such as sentiment, summary, praised features, and common issues
- open a dedicated `Source Review` page to walk through the Go backend architecture and source files

## Highlights

- Steam game search with local suggestion data
- AI review analysis flow connected to `POST /steam/analyze`
- Result dashboard with sentiment chart, summary, topics, praised features, and common issues
- Metadata strip for genre, release year, Steam App ID, and review sample size
- `Mock Mode` for UI demos without a running backend
- `Source Review` page with:
  - request flow mapping
  - backend repo structure
  - interactive code viewer for important Go backend files

## Tech Stack

- React 19
- TypeScript
- Vite
- Ant Design
- Axios
- Recharts

## Pages

### Home

The main analysis experience:
- search or select a game
- choose a review limit
- call the analysis API
- inspect the normalized result UI

### Source Review

A backend walkthrough page for portfolio/demo use:
- clickable backend file tree
- formatted code viewer
- request flow visualization
- backend architecture section

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the local demo

The default development server and production build use six games and 600 simulated reviews. All analysis, filters, thumbnails and evidence work locally.

```bash
npm run dev
```

The app will usually be available at `http://localhost:5173`.

## Available Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Backend base URL used for live analysis requests |
| `VITE_DEFAULT_REVIEW_LANGUAGE` | `english` | Default review language sent to the backend |
| `VITE_MOCK_MODE` | `true` | When `true`, the app uses local mock analysis data instead of calling the backend |

## Backend Contract

The frontend calls:

```http
POST {VITE_API_BASE_URL}/steam/analyze
Content-Type: application/json
```

Request body:

```json
{
  "appId": "1245620",
  "limit": 50,
  "language": "english"
}
```

The UI is tolerant to multiple backend naming styles and normalizes them into one frontend shape.

Supported examples:

```json
{
  "summary": "Players love the world design and combat depth.",
  "praised_features": ["world design", "combat depth"],
  "common_issues": ["performance stutter"],
  "topics": ["combat", "exploration", "performance"],
  "sentiment": {
    "positive": 62,
    "neutral": 18,
    "negative": 20
  }
}
```

```json
{
  "aiSummary": "Players love the world design and combat depth.",
  "praisedFeatures": ["world design", "combat depth"],
  "commonComplaints": ["performance stutter"],
  "topics": ["combat", "exploration", "performance"],
  "sentiment": {
    "positive": 62,
    "neutral": 18,
    "negative": 20
  }
}
```

Normalization is handled in `src/utils/resultMapper.ts`.

## Mock Mode

Choose a sample game or type its name or Steam App ID. Select 5 to 100 reviews and run Standard or Advanced analysis.

- Each game has a fixed set of 100 simulated reviews. Using the same limit selects the same rows every time.
- The dashboard calculates sentiment, topics, praise and complaints from the selected sample. A review can mention two topics and contain both praise and criticism.
- Select a finding to see matching reviews. Filter by sentiment, search the text or reset the filters.
- Advanced mode shows evidence quotes and compares the selected sample with the oldest 50 simulated reviews for that game. Changes are expressed in percentage points. Samples larger than 50 overlap the reference set.

### Explore reports

- Choose 25, 50 or 100 reviews with the shortcuts, or enter a custom size from 5 to 100. Click a sentiment in the dashboard to filter the displayed reviews.
- Combine text, sentiment, recommendation and topic filters. Sort by date, helpful votes or hours played.
- History saves the last 30 successful demo analyses in local storage on this browser. Opening a report rebuilds it from the local dataset and its saved game, sample size and analysis mode.
- Select two reports in History, or open Compare and choose games directly. The chart shows the second sample minus the first in percentage points. Swap reverses the direction. Analyses of the same game use overlapping samples.

## Project Structure

```text
src/
  app/                         Main app composition
  components/
    common/                    Empty, loading, error, shared UI blocks
    layout/                    Header, hero, supporting layout sections
    results/                   Insight dashboard components
    search/                    Search form and analysis controls
    source-review/             Code viewer and backend architecture blocks
  config/                      Runtime env config
  data/
    mock/                      Mock games and mock analyze responses
    flowMapping.ts             File-to-request-flow mapping
    sourceFiles.ts             Backend source file data for the code viewer
  hooks/                       Search and analyze logic
  pages/                       Full-page views such as Source Review
  services/                    API calls and mock/live switching
  types/                       Shared TypeScript models
  utils/                       Constants and response normalization helpers
```

## Key Files

- `src/app/App.tsx` — top-level app shell and page navigation
- `src/components/search/SearchPanel.tsx` — main game search and analysis controls
- `src/components/results/ResultGrid.tsx` — analysis result dashboard
- `src/hooks/useAnalyzeReviews.ts` — loading, error, and analysis request flow
- `src/services/api.ts` — live API request + mock mode handling
- `src/utils/resultMapper.ts` — backend response normalization
- `src/pages/SourceReviewPage.tsx` — backend walkthrough page
- `src/components/source-review/CodeViewer.tsx` — backend source viewer
- `src/data/sourceFiles.ts` — curated backend files shown in the code viewer

## Current Notes

- Search suggestions currently come from local mock game data
- The live backend integration requires the explicit live mode described below.
- The `Source Review` page is intentionally curated for explanation/demo quality, not as a full repository browser

## Recommended Backend Setup

If you want to run the frontend against the real backend:

1. Start your Go backend on `http://localhost:8080`
2. Make sure `POST /steam/analyze` is available
3. Set `VITE_MOCK_MODE=false` in a local environment file.
4. Start the explicit integration mode with `npm run dev -- --mode live`.
