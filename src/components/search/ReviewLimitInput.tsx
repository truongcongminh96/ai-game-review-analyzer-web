import {InputNumber} from 'antd';

type ReviewLimitInputProps = {
    value: number;
    onChange: (value: number) => void;
};

function ReviewLimitInput({value, onChange}: ReviewLimitInputProps) {
    return (
        <InputNumber
            id="analysis-limit"
            min={5}
            max={100}
            step={5}
            size="large"
            className="analysis-limit-input"
            value={value}
            onChange={(nextValue) => onChange(Number(nextValue) || 0)}
        />
    );
}

export default ReviewLimitInput;
