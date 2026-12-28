import {SlidersOutlined} from '@ant-design/icons';
import type {AnalysisMode} from '../../types/analyze';
import type {GameOption} from '../../types/game';
import AnalysisModeSwitch from './AnalysisModeSwitch';
import AnalyzeButton from './AnalyzeButton';
import GameAutocomplete from './GameAutocomplete';
import ReviewLimitInput from './ReviewLimitInput';

type SearchPanelProps = {
    gameQuery: string;
    gameOptions: GameOption[];
    selectedGame: GameOption | null;
    limit: number;
    analysisMode: AnalysisMode;
    loading: boolean;
    onGameChange: (value: string) => void;
    onGameSelect: (value: string) => void;
    onLimitChange: (value: number) => void;
    onAnalysisModeChange: (mode: AnalysisMode) => void;
    onAnalyze: () => void | Promise<void>;
};

function SearchPanel({
    gameQuery,
    gameOptions,
    selectedGame,
    limit,
    analysisMode,
    loading,
    onGameChange,
    onGameSelect,
    onLimitChange,
    onAnalysisModeChange,
    onAnalyze,
}: SearchPanelProps) {
    return (
        <section className="workspace-panel analysis-setup" aria-labelledby="analysis-setup-title">
            <div className="workspace-panel-heading">
                <span className="workspace-section-icon"><SlidersOutlined /></span>
                <h2 id="analysis-setup-title">New analysis</h2>
            </div>

            <div className="analysis-fields" inert={loading}>
                <div className="analysis-field">
                    <label htmlFor="analysis-game">
                        Game title or Steam App ID
                        {selectedGame && selectedGame.label !== selectedGame.appId && (
                            <small>{selectedGame.appId === gameQuery ? selectedGame.label : '#' + selectedGame.appId}</small>
                        )}
                    </label>
                    <GameAutocomplete
                        value={gameQuery}
                        options={gameOptions}
                        onChange={onGameChange}
                        onSelect={onGameSelect}
                    />
                </div>

                <div className="analysis-field">
                    <label htmlFor="analysis-limit">Sample size</label>
                    <div className="analysis-limit-row">
                        <ReviewLimitInput value={limit} onChange={onLimitChange} />
                        <span>5–100 reviews</span>
                    </div>
                </div>

                <AnalysisModeSwitch value={analysisMode} onChange={onAnalysisModeChange} />
            </div>

            <div className="analysis-actions">
                <AnalyzeButton loading={loading} mode={analysisMode} onClick={onAnalyze} />
            </div>
        </section>
    );
}

export default SearchPanel;
