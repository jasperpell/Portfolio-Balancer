import React from 'react';

import { COLORS } from '../constants';

interface AllocationSliderProps {
    label: string;
    value: number;
    onSliderChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    Icon: React.FC;
    color: 'stock' | 'crypto' | 'retirement';
    isLocked: boolean;
    anotherSliderActive: boolean;
    isAffected: boolean;
    onInteractionStart: () => void;
    onInteractionEnd: () => void;
}

export const AllocationSlider: React.FC<AllocationSliderProps> = ({
    label, value, onSliderChange, onInputChange, Icon, color, isLocked,
    anotherSliderActive, isAffected, onInteractionStart, onInteractionEnd
}) => {
    const colorClasses = {
        stock: { accent: 'accent-blue-500', ring: 'focus:ring-blue-500', border: 'border-blue-500' },
        crypto: { accent: 'accent-teal-500', ring: 'focus:ring-teal-500', border: 'border-teal-500' },
        retirement: { accent: 'accent-green-500', ring: 'focus:ring-green-500', border: 'border-green-500' }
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

    const isDisabled = anotherSliderActive;

    const borderClass = isAffected ? 'pulse-border-animation' : 'border-transparent';

    return (
        <div className={`p-4 rounded-lg transition-all duration-300 border ${borderClass} ${anotherSliderActive ? 'opacity-50' : 'opacity-100'}`}>
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-2 font-semibold">
                    <Icon />
                    <span>{label}</span>
                </div>
                <div className="relative flex items-center">
                    <input
                        type="number"
                        min="0"
                        max="100"
                        value={value}
                        onChange={handleInput}
                        onFocus={onInteractionStart}
                        onBlur={handleBlur}
                        disabled={isDisabled}
                        className={`w-24 pl-3 pr-6 py-1 text-right bg-gray-700 border ${borderClass} rounded-md font-mono text-lg transition focus:outline-none focus:ring-2 ${selectedColor.ring} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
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
                disabled={isDisabled}
                className={`w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer ${selectedColor.accent}`}
            />
        </div>
    );
};
