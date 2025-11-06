
import React, { useState } from 'react';
import { Holding } from '../types';
import { UploadIcon, FileIcon, CloseIcon } from './IconComponents';

interface PortfolioInputProps {
    stockFileName: string;
    cryptoFileName: string;
    retirementFileName: string;
    onStockFileUpload: (holdings: Holding[], fileName: string) => void;
    onCryptoFileUpload: (holdings: Holding[], fileName: string) => void;
    onRetirementFileUpload: (holdings: Holding[], fileName: string) => void;
    onStockFileClear: () => void;
    onCryptoFileClear: () => void;
    onRetirementFileClear: () => void;
    customTotalValue: string;
    onCustomTotalValueChange: (value: string) => void;
}

export const PortfolioInput: React.FC<PortfolioInputProps> = ({ 
    stockFileName, 
    cryptoFileName, 
    retirementFileName,
    onStockFileUpload, 
    onCryptoFileUpload, 
    onRetirementFileUpload,
    onStockFileClear,
    onCryptoFileClear,
    onRetirementFileClear,
    customTotalValue,
    onCustomTotalValueChange,
}) => {
    const [csvError, setCsvError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, uploader: (holdings: Holding[], fileName: string) => void) => {
        const file = event.target.files?.[0];
        if (file) {
            setCsvError(null);
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                try {
                    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
                    if (lines.length < 2) {
                        throw new Error('CSV is empty or has only a header row.');
                    }
                    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
                    
                    const hasRequired = ['name', 'symbol', 'price', 'equity'].every(rh => headers.includes(rh));
                    const hasQuantity = headers.includes('shares') || headers.includes('quantity');

                    if (!hasRequired || !hasQuantity) {
                       throw new Error('CSV must contain name, symbol, (shares or quantity), price, and equity columns.');
                    }
                    
                    const holdings: Holding[] = lines.slice(1).map(line => {
                        const values = line.split(',');
                        const holdingData: { [key: string]: string } = {};
                        headers.forEach((header, index) => {
                           holdingData[header] = values[index];
                        });

                        return {
                            name: holdingData.name,
                            symbol: holdingData.symbol,
                            quantity: parseFloat(holdingData.shares || holdingData.quantity),
                            price: parseFloat(holdingData.price),
                            averageCost: parseFloat(holdingData.averagecost || holdingData.averageco || '0'),
                            totalReturn: parseFloat(holdingData.totalreturn || '0'),
                            equity: parseFloat(holdingData.equity),
                        };
                    });
                     uploader(holdings.filter(h => h && !isNaN(h.equity) && !isNaN(h.quantity)), file.name);
                } catch (err) {
                    const message = err instanceof Error ? err.message : 'Please ensure the file is correctly formatted.';
                    setCsvError(`Failed to parse CSV: ${message}`);
                    console.error(err);
                }
            };
            reader.readAsText(file);
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">
            <h2 className="text-xl font-bold mb-1 text-gray-300">2. Input Your Portfolio</h2>
            <p className="text-sm text-gray-500 mb-6">Upload stock/crypto holdings and enter other asset values.</p>

            {csvError && <p className="text-red-400 text-sm mb-4 text-center bg-red-900/30 p-2 rounded-md">{csvError}</p>}
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Stock Holdings (CSV)</label>
                    {stockFileName ? (
                         <div className="flex items-center justify-between w-full h-24 px-4 bg-gray-700/50 border-2 border-gray-600 rounded-md">
                            <div className="flex items-center space-x-3 overflow-hidden">
                                <FileIcon />
                                <span className="font-medium text-gray-300 truncate" title={stockFileName}>{stockFileName}</span>
                            </div>
                            <button 
                                onClick={onStockFileClear} 
                                className="flex-shrink-0 text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-600 transition-colors"
                                aria-label="Remove stock file"
                            >
                                <CloseIcon />
                            </button>
                        </div>
                    ) : (
                        <label htmlFor="stock-file-upload" className="flex items-center justify-center w-full h-24 px-4 transition bg-gray-700/50 border-2 border-gray-600 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-500 focus:outline-none">
                            <span className="flex items-center space-x-2">
                                <UploadIcon />
                                <span className="font-medium text-gray-400">
                                    Drop file or click to upload
                                </span>
                            </span>
                            <input id="stock-file-upload" type="file" accept=".csv" onChange={(e) => handleFileChange(e, onStockFileUpload)} className="hidden" />
                        </label>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Crypto Holdings (CSV)</label>
                    {cryptoFileName ? (
                         <div className="flex items-center justify-between w-full h-24 px-4 bg-gray-700/50 border-2 border-gray-600 rounded-md">
                            <div className="flex items-center space-x-3 overflow-hidden">
                                <FileIcon />
                                <span className="font-medium text-gray-300 truncate" title={cryptoFileName}>{cryptoFileName}</span>
                            </div>
                            <button 
                                onClick={onCryptoFileClear} 
                                className="flex-shrink-0 text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-600 transition-colors"
                                aria-label="Remove crypto file"
                            >
                                <CloseIcon />
                            </button>
                        </div>
                    ) : (
                        <label htmlFor="crypto-file-upload" className="flex items-center justify-center w-full h-24 px-4 transition bg-gray-700/50 border-2 border-gray-600 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-500 focus:outline-none">
                            <span className="flex items-center space-x-2">
                                <UploadIcon />
                                <span className="font-medium text-gray-400">
                                    Drop file or click to upload
                                </span>
                            </span>
                            <input id="crypto-file-upload" type="file" accept=".csv" onChange={(e) => handleFileChange(e, onCryptoFileUpload)} className="hidden" />
                        </label>
                    )}
                </div>

                 <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Retirement Holdings (CSV)</label>
                    {retirementFileName ? (
                         <div className="flex items-center justify-between w-full h-24 px-4 bg-gray-700/50 border-2 border-gray-600 rounded-md">
                            <div className="flex items-center space-x-3 overflow-hidden">
                                <FileIcon />
                                <span className="font-medium text-gray-300 truncate" title={retirementFileName}>{retirementFileName}</span>
                            </div>
                            <button 
                                onClick={onRetirementFileClear} 
                                className="flex-shrink-0 text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-600 transition-colors"
                                aria-label="Remove retirement file"
                            >
                                <CloseIcon />
                            </button>
                        </div>
                    ) : (
                        <label htmlFor="retirement-file-upload" className="flex items-center justify-center w-full h-24 px-4 transition bg-gray-700/50 border-2 border-gray-600 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-500 focus:outline-none">
                            <span className="flex items-center space-x-2">
                                <UploadIcon />
                                <span className="font-medium text-gray-400">
                                    Drop file or click to upload
                                </span>
                            </span>
                            <input id="retirement-file-upload" type="file" accept=".csv" onChange={(e) => handleFileChange(e, onRetirementFileUpload)} className="hidden" />
                        </label>
                    )}
                </div>
                <div>
                    <label htmlFor="total-value-input" className="block text-sm font-medium text-gray-400 mb-2">
                        Or Enter Total Portfolio Value
                    </label>
                    <input
                        id="total-value-input"
                        type="number"
                        value={customTotalValue}
                        onChange={(e) => onCustomTotalValueChange(e.target.value)}
                        disabled={!!(stockFileName && cryptoFileName && retirementFileName)}
                        className="w-full px-4 py-2 bg-gray-700/50 border-2 border-gray-600 rounded-md focus:outline-none focus:border-blue-500 disabled:opacity-50"
                        placeholder="e.g., 100000"
                    />
                </div>
            </div>
        </div>
    );
};
