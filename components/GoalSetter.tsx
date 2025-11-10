import React, { useState } from 'react';
import { Allocation } from '../types';
import { RebalanceTable } from './RebalanceTable';

interface RebalanceData {
    assetClass: string;
    currentValue: number;
    targetValue: number;
    difference: number;
}
import { MaterialIcon } from './MaterialIcon';
import { COLORS } from '../constants';
import { AllocationSlider } from './AllocationSlider';

interface GoalSetterProps {
    targetAllocation: Allocation;
    setTargetAllocation: React.Dispatch<React.SetStateAction<Allocation>>;
    rebalanceData?: RebalanceData[];
}

type AllocationAsset = keyof Allocation;

export const GoalSetter: React.FC<GoalSetterProps> = ({ targetAllocation, setTargetAllocation, rebalanceData }) => {
    const [activeSlider, setActiveSlider] = useState<AllocationAsset | null>(null);
    const [lockedSlider, setLockedSlider] = useState<AllocationAsset | null>(null);

    const handleInteractionStart = (asset: AllocationAsset) => {
        setActiveSlider(asset);
        if (lockedSlider === asset) {
            setLockedSlider(null);
        }
    };

    const handleInteractionEnd = (asset: AllocationAsset) => {
        setActiveSlider(null);
        setLockedSlider(asset);
    };

    const handleAllocationChange = (changedAsset: AllocationAsset, value: number) => {
        const lockedValue = lockedSlider ? targetAllocation[lockedSlider] : 0;
        const maxValue = (lockedSlider && lockedSlider !== changedAsset) ? 100 - lockedValue : 100;
        const newValue = Math.max(0, Math.min(value, maxValue));
        let newAllocation = { ...targetAllocation, [changedAsset]: newValue };

        const otherAssets = (Object.keys(newAllocation) as AllocationAsset[]).filter(a => a !== changedAsset);
        
        let assetToAdjust: AllocationAsset | null = null;
        if (lockedSlider && lockedSlider !== changedAsset) {
            assetToAdjust = otherAssets.find(a => a !== lockedSlider) || null;
        } else {
            // Proportional adjustment if no slider is locked
            const unlockedAssets = otherAssets.filter(a => a !== lockedSlider);
            const totalToDistribute = 100 - newValue;
            const sumOfUnlocked = unlockedAssets.reduce((acc, asset) => acc + targetAllocation[asset], 0);

            if (sumOfUnlocked === 0) {
                const equalShare = totalToDistribute / unlockedAssets.length;
                unlockedAssets.forEach(asset => {
                    newAllocation[asset] = Math.round(equalShare);
                });
            } else {
                unlockedAssets.forEach(asset => {
                    const ratio = targetAllocation[asset] / sumOfUnlocked;
                    newAllocation[asset] = Math.round(totalToDistribute * ratio);
                });
            }
        }

        if (assetToAdjust) {
            const lockedValue = lockedSlider ? newAllocation[lockedSlider] : 0;
            newAllocation[assetToAdjust] = 100 - newValue - lockedValue;
        }

        // Ensure total is 100 due to rounding
    let currentTotal = (Object.values(newAllocation) as number[]).reduce((sum, val) => sum + val, 0);
        const diff = 100 - currentTotal;

        if (diff !== 0) {
            const unlockedAssetForRounding = otherAssets.find(a => a !== lockedSlider);
            if (unlockedAssetForRounding) {
                newAllocation[unlockedAssetForRounding] += diff;
            }
        }

        setTargetAllocation(newAllocation);
    };

    return (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">
            <h2 className="text-xl font-bold mb-1 text-gray-300">Set Your Goals</h2>
            <p className="text-sm text-gray-500 mb-6">Define your ideal investment mix.</p>
            <div className="space-y-6">
                <AllocationSlider
                    label="Stocks" 
                    value={targetAllocation.stock} 
                    onSliderChange={(e) => handleAllocationChange('stock', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('stock', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={() => <MaterialIcon iconName="trending_up" className="mr-2 align-middle" color={COLORS.stock} />}
                    color="stock"
                    isLocked={lockedSlider === 'stock'}
                    anotherSliderActive={activeSlider !== null && activeSlider !== 'stock'}
                    isAffected={activeSlider !== null && activeSlider !== 'stock' && lockedSlider !== 'stock'}
                    onInteractionStart={() => handleInteractionStart('stock')}
                    onInteractionEnd={() => handleInteractionEnd('stock')}
                />
                <AllocationSlider
                    label="Crypto" 
                    value={targetAllocation.crypto} 
                    onSliderChange={(e) => handleAllocationChange('crypto', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('crypto', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={() => <MaterialIcon iconName="currency_bitcoin" className="mr-2 align-middle" color={COLORS.crypto} />}
                    color="crypto"
                    isLocked={lockedSlider === 'crypto'}
                    anotherSliderActive={activeSlider !== null && activeSlider !== 'crypto'}
                    isAffected={activeSlider !== null && activeSlider !== 'crypto' && lockedSlider !== 'crypto'}
                    onInteractionStart={() => handleInteractionStart('crypto')}
                    onInteractionEnd={() => handleInteractionEnd('crypto')}
                />
                <AllocationSlider
                    label="Retirement" 
                    value={targetAllocation.retirement} 
                    onSliderChange={(e) => handleAllocationChange('retirement', parseInt(e.target.value, 10))}
                    onInputChange={(e) => handleAllocationChange('retirement', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                    Icon={() => <MaterialIcon iconName="savings" className="mr-2 align-middle" color={COLORS.retirement} />}
                    color="retirement"
                    isLocked={lockedSlider === 'retirement'}
                    anotherSliderActive={activeSlider !== null && activeSlider !== 'retirement'}
                    isAffected={activeSlider !== null && activeSlider !== 'retirement' && lockedSlider !== 'retirement'}
                    onInteractionStart={() => handleInteractionStart('retirement')}
                    onInteractionEnd={() => handleInteractionEnd('retirement')}
                />
            </div>
            {/* Render rebalancing actions under the goals section */}
            {rebalanceData && rebalanceData.length > 0 && (
                <div className="mt-6">
                    <RebalanceTable data={rebalanceData} />
                </div>
            )}
        </div>
    );
};