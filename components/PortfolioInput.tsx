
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

    const allFilesUploaded = !!(stockFileName && cryptoFileName && retirementFileName);

    return (
        <div className="bg-gray-800/50 p-4 rounded-lg">
            {csvError && <p className="w-full text-red-400 text-sm mb-3 text-center bg-red-900/30 p-2 rounded-md">{csvError}</p>}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
                {/* Stock Holdings */}
                <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-gray-400">Stocks</label>
                    {stockFileName ? (
                        <div className="flex items-center justify-between h-10 px-3 bg-gray-700/50 border-2 border-gray-600 rounded-md text-sm">
                            <FileIcon className="h-4 w-4 mr-2" />
                            <span className="font-medium text-gray-300 truncate max-w-[100px]" title={stockFileName}>{stockFileName}</span>
                            <button onClick={onStockFileClear} className="ml-2 text-gray-400 hover:text-white"><CloseIcon className="h-4 w-4" /></button>
                        </div>
                    ) : (
                        <label htmlFor="stock-file-upload" className="flex items-center justify-center h-10 px-3 transition bg-gray-700/50 border-2 border-gray-600 border-dashed rounded-md cursor-pointer hover:border-gray-500">
                            <UploadIcon className="h-4 w-4 mr-2" />
                            <span className="text-sm font-medium text-gray-400">Upload</span>
                            <input id="stock-file-upload" type="file" accept=".csv" onChange={(e) => handleFileChange(e, onStockFileUpload)} className="hidden" />
                        </label>
                    )}
                </div>

                {/* Crypto Holdings */}
                <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-gray-400">Crypto</label>
                    {cryptoFileName ? (
                        <div className="flex items-center justify-between h-10 px-3 bg-gray-700/50 border-2 border-gray-600 rounded-md text-sm">
                            <FileIcon className="h-4 w-4 mr-2" />
                            <span className="font-medium text-gray-300 truncate max-w-[100px]" title={cryptoFileName}>{cryptoFileName}</span>
                            <button onClick={onCryptoFileClear} className="ml-2 text-gray-400 hover:text-white"><CloseIcon className="h-4 w-4" /></button>
                        </div>
                    ) : (
                        <label htmlFor="crypto-file-upload" className="flex items-center justify-center h-10 px-3 transition bg-gray-700/50 border-2 border-gray-600 border-dashed rounded-md cursor-pointer hover:border-gray-500">
                            <UploadIcon className="h-4 w-4 mr-2" />
                            <span className="text-sm font-medium text-gray-400">Upload</span>
                            <input id="crypto-file-upload" type="file" accept=".csv" onChange={(e) => handleFileChange(e, onCryptoFileUpload)} className="hidden" />
                        </label>
                    )}
                </div>

                {/* Retirement Holdings */}
                <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-gray-400">Retirement</label>
                    {retirementFileName ? (
                        <div className="flex items-center justify-between h-10 px-3 bg-gray-700/50 border-2 border-gray-600 rounded-md text-sm">
                            <FileIcon className="h-4 w-4 mr-2" />
                            <span className="font-medium text-gray-300 truncate max-w-[100px]" title={retirementFileName}>{retirementFileName}</span>
                            <button onClick={onRetirementFileClear} className="ml-2 text-gray-400 hover:text-white"><CloseIcon className="h-4 w-4" /></button>
                        </div>
                    ) : (
                        <label htmlFor="retirement-file-upload" className="flex items-center justify-center h-10 px-3 transition bg-gray-700/50 border-2 border-gray-600 border-dashed rounded-md cursor-pointer hover:border-gray-500">
                            <UploadIcon className="h-4 w-4 mr-2" />
                            <span className="text-sm font-medium text-gray-400">Upload</span>
                            <input id="retirement-file-upload" type="file" accept=".csv" onChange={(e) => handleFileChange(e, onRetirementFileUpload)} className="hidden" />
                        </label>
                    )}
                </div>

                {/* Hide custom value field if all files uploaded */}
                {!allFilesUploaded && (
                    <div className="flex items-center space-x-2">
                        <label htmlFor="total-value-input" className="text-sm font-medium text-gray-400">
                            Custom Value
                        </label>
                        <input
                            id="total-value-input"
                            type="text"
                            value={customTotalValue ? `$${customTotalValue}` : ''}
                            onChange={(e) => {
                                const value = e.target.value.replace(/[^0-9.]/g, '');
                                onCustomTotalValueChange(value);
                            }}
                            className="w-36 h-10 px-3 bg-gray-700/50 border-2 border-gray-600 rounded-md focus:outline-none focus:border-blue-500 text-sm"
                            placeholder="$0"
                        />
                    </div>
                )}
            </div>
        </div>
    );
};
