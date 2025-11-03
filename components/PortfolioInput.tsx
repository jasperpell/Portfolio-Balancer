
import React, { useState } from 'react';
import { Holding } from '../types';
import { UploadIcon } from './IconComponents';

interface PortfolioInputProps {
    onFileUpload: (holdings: Holding[]) => void;
    onOtherAssetsChange: (assets: { crypto: number, retirement: number }) => void;
}

export const PortfolioInput: React.FC<PortfolioInputProps> = ({ onFileUpload, onOtherAssetsChange }) => {
    const [fileName, setFileName] = useState<string>('');
    const [cryptoValue, setCryptoValue] = useState<string>('');
    const [retirementValue, setRetirementValue] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setFileName(file.name);
            setError(null);
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                try {
                    const lines = text.split('\n').filter(line => line.trim() !== '');
                    const headers = lines[0].split(',').map(h => h.trim());
                    const requiredHeaders = ['name', 'symbol', 'shares', 'price', 'equity'];
                    if (!requiredHeaders.every(h => headers.includes(h))) {
                       throw new Error('CSV must contain name, symbol, shares, price, and equity columns.');
                    }
                    
                    const holdings: Holding[] = lines.slice(1).map(line => {
                        const values = line.split(',');
                        const holdingData: any = {};
                        headers.forEach((header, index) => {
                           holdingData[header] = values[index];
                        });

                        return {
                            name: holdingData.name,
                            symbol: holdingData.symbol,
                            shares: parseFloat(holdingData.shares),
                            price: parseFloat(holdingData.price),
                            averageCost: parseFloat(holdingData.averageCost || '0'),
                            totalReturn: parseFloat(holdingData.totalReturn || '0'),
                            equity: parseFloat(holdingData.equity),
                        };
                    });
                     onFileUpload(holdings.filter(h => !isNaN(h.equity)));
                } catch (err) {
                    setError('Failed to parse CSV. Please ensure it is correctly formatted.');
                    console.error(err);
                }
            };
            reader.readAsText(file);
        }
    };

    const handleValueChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
        if (/^\d*\.?\d*$/.test(value)) { // allow numbers and one decimal
            setter(value);
            const cryptoNum = parseFloat(value === cryptoValue ? value : cryptoValue) || 0;
            const retirementNum = parseFloat(value === retirementValue ? value : retirementValue) || 0;
            onOtherAssetsChange({ crypto: cryptoNum, retirement: retirementNum });
        }
    }


    return (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">
            <h2 className="text-xl font-bold mb-1 text-gray-300">2. Input Your Portfolio</h2>
            <p className="text-sm text-gray-500 mb-6">Upload stock holdings and enter other asset values.</p>

            {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Stock Holdings (CSV)</label>
                    <label htmlFor="file-upload" className="flex items-center justify-center w-full h-24 px-4 transition bg-gray-700/50 border-2 border-gray-600 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-500 focus:outline-none">
                        <span className="flex items-center space-x-2">
                            <UploadIcon />
                            <span className="font-medium text-gray-400">
                                {fileName || 'Drop file or click to upload'}
                            </span>
                        </span>
                        <input id="file-upload" type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
                    </label>
                </div>
                
                 <div>
                    <label htmlFor="crypto-value" className="block text-sm font-medium text-gray-400 mb-2">Total Crypto Value</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">$</span>
                        <input
                            id="crypto-value"
                            type="text"
                            value={cryptoValue}
                            onChange={(e) => handleValueChange(setCryptoValue, e.target.value)}
                            placeholder="e.g., 5000"
                            className="w-full pl-7 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>

                 <div>
                    <label htmlFor="retirement-value" className="block text-sm font-medium text-gray-400 mb-2">Total Retirement Value</label>
                     <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">$</span>
                        <input
                            id="retirement-value"
                            type="text"
                            value={retirementValue}
                            onChange={(e) => handleValueChange(setRetirementValue, e.target.value)}
                            placeholder="e.g., 25000"
                            className="w-full pl-7 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
