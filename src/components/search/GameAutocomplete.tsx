import {AutoComplete, Input} from 'antd';
import {SearchOutlined} from '@ant-design/icons';
import {env} from '../../config/env';
import type {GameOption} from '../../types/game';

type GameAutocompleteProps = {
    value: string;
    options: GameOption[];
    onChange: (value: string) => void;
    onSelect: (value: string) => void;
};

function GameAutocomplete({value, options, onChange, onSelect}: GameAutocompleteProps) {
    return (
        <AutoComplete
            id="analysis-game"
            className="analysis-game-input"
            virtual={false}
            options={options.map((option) => ({
                value: option.appId,
                label: (
                    <div className="analysis-game-suggestion">
                        <strong>{option.label}</strong>
                        <small>#{option.appId}</small>
                    </div>
                ),
            }))}
            value={value}
            onSelect={onSelect}
            onChange={onChange}
            notFoundContent={env.mockMode ? 'Choose a title or ID from Sample games.' : 'Enter a numeric Steam App ID.'}
            showSearch={{filterOption: false}}
        >
            <Input size="large" prefix={<SearchOutlined aria-hidden="true" />} placeholder="Search a game or enter an App ID" />
        </AutoComplete>
    );
}

export default GameAutocomplete;
