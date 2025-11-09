import React from 'react';
import { MaterialIcon } from './MaterialIcon';
import { COLORS } from '../constants';

interface RebalanceData {
    assetClass: string;
    currentValue: number;
    targetValue: number;
    difference: number;
}

interface RebalanceTableProps {
    data: RebalanceData[];
}

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

export const RebalanceTable: React.FC<RebalanceTableProps> = ({ data }) => {
    if (data.length === 0) {
        return null;
    }

    const getIcon = (assetClass: string) => {
        switch (assetClass) {
            case 'Stocks':
                return 'trending_up';
            case 'Crypto':
                return 'currency_bitcoin';
            case 'Retirement':
                return 'savings';
            default:
                return 'account_balance';
        }
    };

    const getColor = (assetClass: string) => {
        switch (assetClass) {
            case 'Stocks':
                return COLORS.stock;
            case 'Crypto':
                return COLORS.crypto;
            case 'Retirement':
                return COLORS.retirement;
            default:
                return undefined;
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-center text-gray-300">Rebalancing Actions</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                Account
                            </th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                                Current Value
                            </th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                                Target Value
                            </th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                                Difference
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {data.map((item) => (
                            <tr key={item.assetClass}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-100">
                                    <MaterialIcon iconName={getIcon(item.assetClass)} className="mr-2 align-middle" color={getColor(item.assetClass)} />
                                    {item.assetClass}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-right font-mono">{formatCurrency(item.currentValue)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-right font-mono">{formatCurrency(item.targetValue)}</td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-mono ${item.difference >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    {item.difference >= 0 ? '+' : ''}{formatCurrency(item.difference)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
