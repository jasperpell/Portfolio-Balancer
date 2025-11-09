
import React from 'react';
import { COLORS } from '../constants';

interface AccountValuesProps {
    stockValue: number;
    cryptoValue: number;
    retirementValue: number;
    manualStockValue: string;
    manualCryptoValue: string;
    manualRetirementValue: string;
    onStockValueChange: (value: string) => void;
    onCryptoValueChange: (value: string) => void;
    onRetirementValueChange: (value: string) => void;
    filesUploadedCount: number;
    stockFileName: string;
    cryptoFileName: string;
    retirementFileName: string;
}

export const AccountValues: React.FC<AccountValuesProps> = ({
    stockValue,
    cryptoValue,
    retirementValue,
    manualStockValue,
    manualCryptoValue,
    manualRetirementValue,
    onStockValueChange,
    onCryptoValueChange,
    onRetirementValueChange,
    filesUploadedCount,
    stockFileName,
    cryptoFileName,
    retirementFileName,
}) => {
    const showManualInputs = filesUploadedCount < 2;

    const formatValue = (value: string) => {
        if (!value) return '';
        return `$${value}`;
    };

    const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>, handler: (value: string) => void) => {
        const value = e.target.value.replace(/[^0-9.]/g, '');
        handler(value);
    };

    return (
        <div className="bg-gray-800/50 p-4 rounded-lg">
            <h2 className="text-lg font-bold mb-4 text-center text-gray-300">Account Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col items-center">
                    <label className="text-sm font-medium text-gray-400">Stocks</label>
                    {showManualInputs && !stockFileName ? (
                        <input
                            type="text"
                            value={formatValue(manualStockValue)}
                            onChange={(e) => handleValueChange(e, onStockValueChange)}
                            className="w-full h-10 px-3 mt-1 bg-gray-700/50 border-2 border-gray-600 rounded-md focus:outline-none focus:border-blue-500 text-sm text-center"
                            placeholder="$0"
                        />
                    ) : (
                        <p className="text-lg font-mono tracking-wider">
                            <span style={{ color: COLORS.stock }}>${stockValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </p>
                    )}
                </div>
                <div className="flex flex-col items-center">
                    <label className="text-sm font-medium text-gray-400">Crypto</label>
                    {showManualInputs && !cryptoFileName ? (
                        <input
                            type="text"
                            value={formatValue(manualCryptoValue)}
                            onChange={(e) => handleValueChange(e, onCryptoValueChange)}
                            className="w-full h-10 px-3 mt-1 bg-gray-700/50 border-2 border-gray-600 rounded-md focus:outline-none focus:border-blue-500 text-sm text-center"
                            placeholder="$0"
                        />
                    ) : (
                        <p className="text-lg font-mono tracking-wider">
                            <span style={{ color: COLORS.crypto }}>${cryptoValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </p>
                    )}
                </div>
                <div className="flex flex-col items-center">
                    <label className="text-sm font-medium text-gray-400">Retirement</label>
                    {showManualInputs && !retirementFileName ? (
                        <input
                            type="text"
                            value={formatValue(manualRetirementValue)}
                            onChange={(e) => handleValueChange(e, onRetirementValueChange)}
                            className="w-full h-10 px-3 mt-1 bg-gray-700/50 border-2 border-gray-600 rounded-md focus:outline-none focus:border-blue-500 text-sm text-center"
                            placeholder="$0"
                        />
                    ) : (
                        <p className="text-lg font-mono tracking-wider">
                            <span style={{ color: COLORS.retirement }}>${retirementValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};
