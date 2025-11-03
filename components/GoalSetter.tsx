import React from 'react';
import { Allocation } from '../types';
import { StockIcon, CryptoIcon, RetirementIcon } from './IconComponents';

interface GoalSetterProps {
    targetAllocation: Allocation;
    setTargetAllocation: React.Dispatch<React.SetStateAction<Allocation>>;
}

export const GoalSetter: React.FC<GoalSetterProps> = ({ targetAllocation, setTargetAllocation }) => {

    const handleAllocationChange = (asset: keyof Allocation, value: number) => {
        // Clamp value between 0 and 100
        const newValue = Math.max(0, Math.min(100, value));

        const otherAssetsTotal = 100 - newValue;
        const oldOtherAssetsTotal = 100 - targetAllocation[asset];
        
        let newAllocation: Allocation = { ...targetAllocation, [asset]: newValue };

        const otherAssets = (Object.keys(newAllocation) as (keyof Allocation)[]).filter(k => k !== asset);

        if (oldOtherAssetsTotal > 0) {
            const ratio1 = targetAllocation[otherAssets[0]] / oldOtherAssetsTotal;
            newAllocation[otherAssets[0]] = Math.round(otherAssetsTotal * ratio1);
            newAllocation[otherAssets[1]] = 100 - newValue - newAllocation[otherAssets[0]]; // The rest
        } else { // Handle case where one asset was 100% or user types 100
             newAllocation[otherAssets[0]] = Math.floor(otherAssetsTotal / 2);
             newAllocation[otherAssets[1]] = Math.ceil(otherAssetsTotal / 2);
        }

        // Final check to ensure it adds to 100 due to rounding
        const finalTotal = newAllocation.stock + newAllocation.crypto + newAllocation.retirement;
        if (finalTotal !== 100) {
            const diff = 100 - finalTotal;
            // Adjust one of the other assets
            const assetToAdjust = otherAssets.find(a => newAllocation[a] + diff >= 0) || asset;
            newAllocation[assetToAdjust] += diff;
        }

        setTargetAllocation(newAllocation);
    };

    return (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">
            <h2 className="text-xl font-bold mb-1 text-gray-300">1. Set Your Goals</h2>
            <p className="text-sm text-gray-500 mb-6">Define your ideal investment mix.</p>
            <div className="space-y-6">
                <AllocationInput 
                    label="Stocks" 
                    value={targetAllocation.stock} 
                    onSliderChange={(e) => handleAllocationChange('stock', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('stock', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={StockIcon}
                    color="green"
                />
                <AllocationInput 
                    label="Crypto" 
                    value={targetAllocation.crypto} 
                    onSliderChange={(e) => handleAllocationChange('crypto', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('crypto', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={CryptoIcon}
                    color="blue"
                />
                <AllocationInput 
                    label="Retirement" 
                    value={targetAllocation.retirement} 
                    onSliderChange={(e) => handleAllocationChange('retirement', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('retirement', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={RetirementIcon}
                    color="purple"
                />
            </div>
        </div>
    );
};

interface AllocationInputProps {
    label: string;
    value: number;
    onSliderChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    Icon: React.FC;
    color: 'green' | 'blue' | 'purple';
}

const AllocationInput: React.FC<AllocationInputProps> = ({ label, value, onSliderChange, onInputChange, Icon, color }) => {
    const colorClasses = {
        green: { accent: 'accent-green-500', ring: 'focus:ring-green-500', border: 'focus:border-green-500' },
        blue: { accent: 'accent-blue-500', ring: 'focus:ring-blue-500', border: 'focus:border-blue-500' },
        purple: { accent: 'accent-purple-500', ring: 'focus:ring-purple-500', border: 'focus:border-purple-500' }
    };
    
    const selectedColor = colorClasses[color];

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Allow empty string for clearing input, otherwise parse as number
        if (e.target.value === '' || (parseInt(e.target.value) >= 0 && parseInt(e.target.value) <= 100)) {
            onInputChange(e);
        }
    };


    return (
        <div>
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
                        onBlur={(e) => { // handle case where user leaves input empty
                            if(e.target.value === '') {
                                onInputChange({ ...e, target: {...e.target, value: '0'}});
                            }
                        }}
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
                className={`w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer ${selectedColor.accent}`}
            />
        </div>
    );
};