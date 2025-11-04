import React from 'react';
import { Allocation } from '../types';

interface AllocationSliderProps {
    label: string;
    value: number;
    onSliderChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    Icon: React.FC;
    color: 'green' | 'blue' | 'purple';
    isLocked: boolean;
    onInteractionStart: () => void;
    onInteractionEnd: () => void;
}

export const AllocationSlider: React.FC<AllocationSliderProps> = ({
    label, value, onSliderChange, onInputChange, Icon, color, isLocked,
    onInteractionStart, onInteractionEnd
}) => {
    const colorClasses = {
        green: { accent: 'accent-green-500', ring: 'focus:ring-green-500', border: 'focus:border-green-500' },
        blue: { accent: 'accent-blue-500', ring: 'focus:ring-blue-500', border: 'focus:border-blue-500' },
        purple: { accent: 'accent-purple-500', ring: 'focus:ring-purple-500', border: 'focus:border-purple-500' }
    };

    const selectedColor = colorClasses[color];

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value === '' || (parseInt(e.target.value) >= 0 && parseInt(e.target.value) <= 100)) {
            onInputChange(e);
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        if (e.target.value === '') {
            onInputChange({ ...e, target: { ...e.target, value: '0' } });
        }
        onInteractionEnd();
    };

    return (
        <div className={`transition-opacity duration-300 ${isLocked ? 'opacity-50' : 'opacity-100'}`}>
            <div className="flex justify-between items-center mb-2">
                <label className="flex items-center space-x-2 font-semibold">
                    <Icon />
                    <span>{label}</span>
                </label>
                <div className="relative flex items-center">
                    <input
                        type="number"
                        min="0"
                        max="100"
                        value={value}
                        onChange={handleInput}
                        onFocus={onInteractionStart}
                        onBlur={handleBlur}
                        disabled={isLocked}
                        className={`w-24 pl-3 pr-6 py-1 text-right bg-gray-700 border border-transparent rounded-md font-mono text-lg transition focus:outline-none focus:ring-2 ${selectedColor.ring} ${selectedColor.border} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                    />
                    <span className="absolute right-2.5 text-gray-400 pointer-events-none">%</span>
                </div>
            </div>
            <input
                type="range"
                min="0"
                max="100"
                value={value}
                onChange={onSliderChange}
                onMouseDown={onInteractionStart}
                onMouseUp={onInteractionEnd}
                onTouchStart={onInteractionStart}
                onTouchEnd={onInteractionEnd}
                disabled={isLocked}
                className={`w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer ${selectedColor.accent}`}
            />
        </div>
    );
};
