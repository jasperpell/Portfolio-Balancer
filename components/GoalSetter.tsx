import React, { useState } from 'react';
import { Allocation } from '../types';
import { StockIcon, CryptoIcon, RetirementIcon } from './IconComponents';
import { AllocationSlider } from './AllocationSlider';

interface GoalSetterProps {
    targetAllocation: Allocation;
    setTargetAllocation: React.Dispatch<React.SetStateAction<Allocation>>;
}

type EditableAllocation = keyof Allocation | null;

export const GoalSetter: React.FC<GoalSetterProps> = ({ targetAllocation, setTargetAllocation }) => {
    const [activeSlider, setActiveSlider] = useState<EditableAllocation>(null);

    const handleInteractionStart = (asset: keyof Allocation) => {
        setActiveSlider(asset);
    };

    const handleInteractionEnd = () => {
        setActiveSlider(null);
    };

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
                <AllocationSlider
                    label="Stocks" 
                    value={targetAllocation.stock} 
                    onSliderChange={(e) => handleAllocationChange('stock', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('stock', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={StockIcon}
                    color="green"
                    isLocked={activeSlider !== null && activeSlider !== 'stock'}
                    onInteractionStart={() => handleInteractionStart('stock')}
                    onInteractionEnd={handleInteractionEnd}
                />
                <AllocationSlider
                    label="Crypto" 
                    value={targetAllocation.crypto} 
                    onSliderChange={(e) => handleAllocationChange('crypto', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('crypto', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={CryptoIcon}
                    color="blue"
                    isLocked={activeSlider !== null && activeSlider !== 'crypto'}
                    onInteractionStart={() => handleInteractionStart('crypto')}
                    onInteractionEnd={handleInteractionEnd}
                />
                <AllocationSlider
                    label="Retirement" 
                    value={targetAllocation.retirement} 
                    onSliderChange={(e) => handleAllocationChange('retirement', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('retirement', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={RetirementIcon}
                    color="purple"
                    isLocked={activeSlider !== null && activeSlider !== 'retirement'}
                    onInteractionStart={() => handleInteractionStart('retirement')}
                    onInteractionEnd={handleInteractionEnd}
                />
            </div>
        </div>
    );
};