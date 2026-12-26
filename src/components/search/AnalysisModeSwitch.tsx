import type {AnalysisMode} from '../../types/analyze';

type AnalysisModeSwitchProps = {
    value: AnalysisMode;
    onChange: (mode: AnalysisMode) => void;
};

const options = [
    {mode: 'standard', name: 'Standard', description: 'Sentiment, themes, and a summary'},
    {mode: 'advanced', name: 'Advanced', description: 'Adds review evidence and run history'},
] as const;

function AnalysisModeSwitch({value, onChange}: AnalysisModeSwitchProps) {
    return (
        <fieldset className="analysis-mode-field">
            <legend>Analysis mode</legend>
            <div className="analysis-modes">
                {options.map(({mode, name, description}) => (
                    <label className="analysis-mode" key={mode}>
                        <input
                            type="radio"
                            name="analysis-mode"
                            value={mode}
                            checked={value === mode}
                            onChange={() => onChange(mode)}
                        />
                        <span>
                            <strong>{name}</strong>
                            <small>{description}</small>
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

export default AnalysisModeSwitch;
