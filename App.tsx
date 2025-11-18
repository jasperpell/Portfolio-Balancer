
import React, { useMemo } from 'react';
import usePersistentState from './hooks/usePersistentState';
import { Allocation, Holding } from './types';
import { GoalSetter } from './components/GoalSetter';
import { PortfolioInput } from './components/PortfolioInput';
import { AllocationChart } from './components/AllocationChart';
import { RebalanceTable } from './components/RebalanceTable';
import { AccountValues } from './components/AccountValues';
import { SharedLegend } from './components/SharedLegend';
import { AIAdvisor } from './components/AIAdvisor';
import { StockMarketBanner } from './components/StockMarketBanner';

const App: React.FC = () => {
    const [targetAllocation, setTargetAllocation] = usePersistentState<Allocation>('targetAllocation', { stock: 60, crypto: 20, retirement: 20 });
    const [stockHoldings, setStockHoldings] = usePersistentState<Holding[]>('stockHoldings', []);
    const [cryptoHoldings, setCryptoHoldings] = usePersistentState<Holding[]>('cryptoHoldings', []);
    const [retirementHoldings, setRetirementHoldings] = usePersistentState<Holding[]>('retirementHoldings', []);
    const [stockFileName, setStockFileName] = usePersistentState<string>('stockFileName', '');
    const [cryptoFileName, setCryptoFileName] = usePersistentState<string>('cryptoFileName', '');
    const [retirementFileName, setRetirementFileName] = usePersistentState<string>('retirementFileName', '');
    const [manualStockValue, setManualStockValue] = usePersistentState<string>('manualStockValue', '');
    const [manualCryptoValue, setManualCryptoValue] = usePersistentState<string>('manualCryptoValue', '');
    const [manualRetirementValue, setManualRetirementValue] = usePersistentState<string>('manualRetirementValue', '');

    const uploadedFilesCount = [stockFileName, cryptoFileName, retirementFileName].filter(Boolean).length;

    const { stockValue, cryptoValue, retirementValue, totalValue } = useMemo(() => {
        let stockVal = stockHoldings.reduce((acc, h) => acc + h.equity, 0);
        let cryptoVal = cryptoHoldings.reduce((acc, h) => acc + h.equity, 0);
        let retirementVal = retirementHoldings.reduce((acc, h) => acc + h.equity, 0);

        if (stockHoldings.length === 0) {
            stockVal = parseFloat(manualStockValue) || 0;
        }
        if (cryptoHoldings.length === 0) {
            cryptoVal = parseFloat(manualCryptoValue) || 0;
        }
        if (retirementHoldings.length === 0) {
            retirementVal = parseFloat(manualRetirementValue) || 0;
        }

        const finalTotal = stockVal + cryptoVal + retirementVal;

        return {
            stockValue: stockVal,
            cryptoValue: cryptoVal,
            retirementValue: retirementVal,
            totalValue: finalTotal
        };
    }, [stockHoldings, cryptoHoldings, retirementHoldings, manualStockValue, manualCryptoValue, manualRetirementValue, uploadedFilesCount]);

    const currentAllocation = useMemo<Allocation>(() => {
        const currentTotal = stockValue + cryptoValue + retirementValue;
        if (currentTotal === 0) {
            return { stock: 0, crypto: 0, retirement: 0 };
        }
        return {
            stock: Math.round((stockValue / currentTotal) * 100),
            crypto: Math.round((cryptoValue / currentTotal) * 100),
            retirement: Math.round((retirementValue / currentTotal) * 100),
        };
    }, [stockValue, cryptoValue, retirementValue]);

    const enoughFilesUploaded = uploadedFilesCount >= 2;
    const rebalanceData = useMemo(() => {
        if (totalValue === 0 || !enoughFilesUploaded) {
            return [];
        }

        const targetStockValue = totalValue * (targetAllocation.stock / 100);
        const targetCryptoValue = totalValue * (targetAllocation.crypto / 100);
        const targetRetirementValue = totalValue * (targetAllocation.retirement / 100);

        return [
            {
                assetClass: 'Stocks',
                currentValue: stockValue,
                targetValue: targetStockValue,
                difference: targetStockValue - stockValue,
            },
            {
                assetClass: 'Crypto',
                currentValue: cryptoValue,
                targetValue: targetCryptoValue,
                difference: targetCryptoValue - cryptoValue,
            },
            {
                assetClass: 'Retirement',
                currentValue: retirementValue,
                targetValue: targetRetirementValue,
                difference: targetRetirementValue - retirementValue,
            },
        ];
    }, [totalValue, stockValue, cryptoValue, retirementValue, targetAllocation, enoughFilesUploaded]);

    const handleStockFileUpload = (newHoldings: Holding[], name: string) => {
        setStockHoldings(newHoldings);
        setStockFileName(name);
    };

    const handleCryptoFileUpload = (newHoldings: Holding[], name: string) => {
        setCryptoHoldings(newHoldings);
        setCryptoFileName(name);
    };
    
    const handleRetirementFileUpload = (newHoldings: Holding[], name: string) => {
        setRetirementHoldings(newHoldings);
        setRetirementFileName(name);
    };

    const handleStockFileClear = () => {
        setStockHoldings([]);
        setStockFileName('');
    };

    const handleCryptoFileClear = () => {
        setCryptoHoldings([]);
        setCryptoFileName('');
    };

    const handleRetirementFileClear = () => {
        setRetirementHoldings([]);
        setRetirementFileName('');
    };

    const handleManualStockValueChange = (value: string) => setManualStockValue(value);
    const handleManualCryptoValueChange = (value: string) => setManualCryptoValue(value);
    const handleManualRetirementValueChange = (value: string) => setManualRetirementValue(value);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            <StockMarketBanner />
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    <header className="flex items-center justify-between mb-8">
                        <div className="flex items-center space-x-3">
                            <h1 className="inline-flex items-baseline gap-2 text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                                <span>Portfolio Rebalancer</span>
                                <span className="text-sm text-gray-400 whitespace-nowrap">by Baggins</span>
                            </h1>
                        </div>
                    </header>

                <div className="mb-8">
                    <PortfolioInput
                        stockFileName={stockFileName}
                        cryptoFileName={cryptoFileName}
                        retirementFileName={retirementFileName}
                        onStockFileUpload={handleStockFileUpload}
                        onCryptoFileUpload={handleCryptoFileUpload}
                        onRetirementFileUpload={handleRetirementFileUpload}
                        onStockFileClear={handleStockFileClear}
                        onCryptoFileClear={handleCryptoFileClear}
                        onRetirementFileClear={handleRetirementFileClear}
                    />
                </div>
                <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-8">
                        <GoalSetter targetAllocation={targetAllocation} setTargetAllocation={setTargetAllocation} />
                        {enoughFilesUploaded && totalValue > 0 && (
                            <div className="mt-6">
                                <RebalanceTable data={rebalanceData} />
                            </div>
                        )}
                    </div>

                    <div className="space-y-8">
                        <AccountValues
                            stockValue={stockValue}
                            cryptoValue={cryptoValue}
                            retirementValue={retirementValue}
                            manualStockValue={manualStockValue}
                            manualCryptoValue={manualCryptoValue}
                            manualRetirementValue={manualRetirementValue}
                            onStockValueChange={handleManualStockValueChange}
                            onCryptoValueChange={handleManualCryptoValueChange}
                            onRetirementValueChange={handleManualRetirementValueChange}
                            stockFileName={stockFileName}
                            cryptoFileName={cryptoFileName}
                            retirementFileName={retirementFileName}
                        />
                       {totalValue > 0 && (
                           <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">
                               <h2 className="text-xl font-bold mb-4 text-center text-gray-300">Portfolio Overview</h2>
                               <p className="text-center text-3xl font-mono mb-6 tracking-wider">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                               <SharedLegend />
                               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                   <div>
                                       <AllocationChart allocation={currentAllocation} title="Current" />
                                   </div>
                                   <div>
                                       <AllocationChart allocation={targetAllocation} title="Target" />
                                   </div>
                               </div>
                           </div>
                       )}
                        <AIAdvisor
                            totalValue={totalValue}
                            currentAllocation={currentAllocation}
                            targetAllocation={targetAllocation}
                        />
                    </div>
                </main>
                </div>
            </div>
        </div>
    );
};

export default App;
