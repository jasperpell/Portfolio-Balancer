import React, { useState } from 'react';
import { Allocation } from '../types';
import { StockIcon, CryptoIcon, RetirementIcon } from './IconComponents';
import { AllocationSlider } from './AllocationSlider';

interface GoalSetterProps {
    targetAllocation: Allocation;
    setTargetAllocation: React.Dispatch<React.SetStateAction<Allocation>>;
}

type AllocationAsset = keyof Allocation;

export const GoalSetter: React.FC<GoalSetterProps> = ({ targetAllocation, setTargetAllocation }) => {
    const [activeSlider, setActiveSlider] = useState<AllocationAsset | null>(null);
    const [lockedSliders, setLockedSliders] = useState<AllocationAsset[]>([]);

    const handleInteractionStart = (asset: AllocationAsset) => {
        setActiveSlider(asset);
    };

    const handleInteractionEnd = () => {
        setActiveSlider(null);
    };

    const handleLockToggle = (asset: AllocationAsset) => {
        setLockedSliders(prev => {
            if (prev.includes(asset)) {
                return prev.filter(a => a !== asset);
            }
            if (prev.length < 2) {
                return [...prev, asset];
            }
            return prev;
        });
    };

    const handleAllocationChange = (changedAsset: AllocationAsset, value: number) => {
        const newValue = Math.max(0, Math.min(100, value));
        let newAllocation = { ...targetAllocation, [changedAsset]: newValue };

        const unlockedAssets = (Object.keys(newAllocation) as AllocationAsset[]).filter(
            a => !lockedSliders.includes(a) && a !== changedAsset
        );

        const lockedAssets = (Object.keys(newAllocation) as AllocationAsset[]).filter(
            a => lockedSliders.includes(a) && a !== changedAsset
        );

        let totalLockedValue = lockedAssets.reduce((acc, asset) => acc + newAllocation[asset], 0);
        
        // When user is sliding, all other unlocked sliders should adjust
        const assetsToAdjust = activeSlider ? unlockedAssets : unlockedAssets.filter(a => a !== changedAsset);

        if (assetsToAdjust.length > 0) {
            let totalToDistribute = 100 - newValue - totalLockedValue;
            let sumOfUnlocked = assetsToAdjust.reduce((acc, asset) => acc + targetAllocation[asset], 0);

            if (sumOfUnlocked === 0) {
                // Distribute equally if ratios are 0
                const equalShare = totalToDistribute / assetsToAdjust.length;
                assetsToAdjust.forEach(asset => {
                    newAllocation[asset] = Math.round(equalShare);
                });
            } else {
                // Distribute proportionally
                assetsToAdjust.forEach(asset => {
                    const ratio = targetAllocation[asset] / sumOfUnlocked;
                    newAllocation[asset] = Math.round(totalToDistribute * ratio);
                });
            }
        }

        // Ensure total is 100 due to rounding
        let currentTotal = Object.values(newAllocation).reduce((sum, val) => sum + val, 0);
        const diff = 100 - currentTotal;

        if (diff !== 0) {
            const assetToAdjustForRounding = assetsToAdjust.length > 0 ? assetsToAdjust[0] : (unlockedAssets.length > 0 ? unlockedAssets[0] : changedAsset);
            if (newAllocation[assetToAdjustForRounding] + diff >= 0) {
              newAllocation[assetToAdjustForRounding] += diff;
            }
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
                    isLocked={lockedSliders.includes('stock')}
                    onLockToggle={() => handleLockToggle('stock')}
                    isInteractive={activeSlider !== null && activeSlider !== 'stock'}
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
                    isLocked={lockedSliders.includes('crypto')}
                    onLockToggle={() => handleLockToggle('crypto')}
                    isInteractive={activeSlider !== null && activeSlider !== 'crypto'}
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
                    isLocked={lockedSliders.includes('retirement')}
                    onLockToggle={() => handleLockToggle('retirement')}
                    isInteractive={activeSlider !== null && activeSlider !== 'retirement'}
                    onInteractionStart={() => handleInteractionStart('retirement')}
                    onInteractionEnd={handleInteractionEnd}
                />
            </div>
        </div>
    );
};