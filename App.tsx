
import React, { useState, useMemo, useCallback } from 'react';
import { Allocation, Holding, ReallocationAction } from './types';
import { GoalSetter } from './components/GoalSetter';
import { PortfolioInput } from './components/PortfolioInput';
import { AllocationChart } from './components/AllocationChart';
import { RebalanceTable } from './components/RebalanceTable';
import { AccountValues } from './components/AccountValues';
import { SharedLegend } from './components/SharedLegend';
// import { Recommendations } from './components/Recommendations';
// import { generateReallocationAdvice } from './services/geminiService';
import { LogoIcon } from './components/IconComponents';

const App: React.FC = () => {
    const [targetAllocation, setTargetAllocation] = useState<Allocation>({ stock: 60, crypto: 20, retirement: 20 });
    const [stockHoldings, setStockHoldings] = useState<Holding[]>([]);
    const [cryptoHoldings, setCryptoHoldings] = useState<Holding[]>([]);
    const [retirementHoldings, setRetirementHoldings] = useState<Holding[]>([]);
    const [stockFileName, setStockFileName] = useState<string>('');
    const [cryptoFileName, setCryptoFileName] = useState<string>('');
    const [retirementFileName, setRetirementFileName] = useState<string>('');
    const [manualStockValue, setManualStockValue] = useState<string>('');
    const [manualCryptoValue, setManualCryptoValue] = useState<string>('');
    const [manualRetirementValue, setManualRetirementValue] = useState<string>('');
    // const [recommendations, setRecommendations] = useState<ReallocationAction[]>([]);
    // const [summary, setSummary] = useState<string>('');
    // const [isLoading, setIsLoading] = useState<boolean>(false);
    // const [error, setError] = useState<string | null>(null);

    const uploadedFilesCount = [stockFileName, cryptoFileName, retirementFileName].filter(Boolean).length;

    const { stockValue, cryptoValue, retirementValue, totalValue } = useMemo(() => {
        let stockVal = stockHoldings.reduce((acc, h) => acc + h.equity, 0);
        let cryptoVal = cryptoHoldings.reduce((acc, h) => acc + h.equity, 0);
        let retirementVal = retirementHoldings.reduce((acc, h) => acc + h.equity, 0);

        if (uploadedFilesCount < 2) {
            if (stockHoldings.length === 0) {
                stockVal = parseFloat(manualStockValue) || 0;
            }
            if (cryptoHoldings.length === 0) {
                cryptoVal = parseFloat(manualCryptoValue) || 0;
            }
            if (retirementHoldings.length === 0) {
                retirementVal = parseFloat(manualRetirementValue) || 0;
            }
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
        // setRecommendations([]);
        // setSummary('');
        // setError(null);
    };

    const handleCryptoFileUpload = (newHoldings: Holding[], name: string) => {
        setCryptoHoldings(newHoldings);
        setCryptoFileName(name);
        // setRecommendations([]);
        // setSummary('');
        // setError(null);
    };
    
    const handleRetirementFileUpload = (newHoldings: Holding[], name: string) => {
        setRetirementHoldings(newHoldings);
        setRetirementFileName(name);
        // setRecommendations([]);
        // setSummary('');
        // setError(null);
    };

    const handleStockFileClear = () => {
        setStockHoldings([]);
        setStockFileName('');
        // setRecommendations([]);
        // setSummary('');
        // setError(null);
    };

    const handleCryptoFileClear = () => {
        setCryptoHoldings([]);
        setCryptoFileName('');
        // setRecommendations([]);
        // setSummary('');
        // setError(null);
    };

    const handleRetirementFileClear = () => {
        setRetirementHoldings([]);
        setRetirementFileName('');
        // setRecommendations([]);
        // setSummary('');
        // setError(null);
    };

    const handleManualStockValueChange = (value: string) => setManualStockValue(value);
    const handleManualCryptoValueChange = (value: string) => setManualCryptoValue(value);
    const handleManualRetirementValueChange = (value: string) => setManualRetirementValue(value);

    /* const handleGetAdvice = useCallback(async () => {
        if (totalValue === 0) {
            setError("Please upload your holdings to get advice.");
            return;
        }
        if (targetAllocation.stock + targetAllocation.crypto + targetAllocation.retirement !== 100) {
            setError("Target allocation percentages must add up to 100%.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setRecommendations([]);
        setSummary('');

        try {
            const advice = await generateReallocationAdvice(
                { stock: stockValue, crypto: cryptoValue, retirement: retirementValue },
                targetAllocation,
                totalValue
            );
            setRecommendations(advice.actions);
            setSummary(advice.summary);
        } catch (e) {
            console.error(e);
            setError("Failed to get advice from AI. Please check your API key and try again.");
        } finally {
            setIsLoading(false);
        }
    }, [totalValue, targetAllocation, stockValue, cryptoValue, retirementValue]); */


    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-3">
                        {/* <LogoIcon /> */}
                        <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                            Portfolio Rebalancer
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
                        {/* Rebalancing actions shown as a separate card beneath the goals card */}
                        {enoughFilesUploaded && totalValue > 0 && (
                            <div className="mt-6">
                                <RebalanceTable data={rebalanceData} />
                            </div>
                        )}
                         {/* <div className="flex justify-center">
                            <button
                                onClick={handleGetAdvice}
                                disabled={isLoading || totalValue === 0}
                                className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                            >
                                {isLoading ? 'Analyzing...' : 'Get Rebalancing Advice'}
                            </button>
                        </div> */}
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
                            filesUploadedCount={uploadedFilesCount}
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
                       {/* RebalanceTable moved under GoalSetter (left column) */}
                        {/* {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">{error}</div>}
                        
                        <Recommendations summary={summary} actions={recommendations} isLoading={isLoading} /> */}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;
