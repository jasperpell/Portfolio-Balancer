
import React from 'react';
import { ReallocationAction } from '../types';
import { ArrowDownIcon, ArrowUpIcon, AdjustIcon } from './IconComponents';

interface RecommendationsProps {
    summary: string;
    actions: ReallocationAction[];
    isLoading: boolean;
}

const ActionIcon: React.FC<{ type: ReallocationAction['type'] }> = ({ type }) => {
    switch(type) {
        case 'BUY': return <ArrowUpIcon className="text-green-400" />;
        case 'SELL': return <ArrowDownIcon className="text-red-400" />;
        case 'ADJUST': return <AdjustIcon className="text-yellow-400" />;
        default: return null;
    }
};

export const Recommendations: React.FC<RecommendationsProps> = ({ summary, actions, isLoading }) => {
    if (isLoading) {
        return (
            <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-4 text-gray-400">AI is analyzing your portfolio...</p>
            </div>
        );
    }

    if (actions.length === 0 && !summary) {
        return (
             <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl text-center text-gray-500">
                <p>Your AI-powered recommendations will appear here.</p>
            </div>
        )
    }

    return (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-gray-300">3. AI Recommendations</h2>
            {summary && <p className="text-gray-400 mb-6 italic">"{summary}"</p>}
            <ul className="space-y-3">
                {actions.map((action, index) => (
                    <li key={index} className="flex items-center bg-gray-700/50 p-4 rounded-lg">
                        <div className="mr-4">
                            <ActionIcon type={action.type} />
                        </div>
                        <div className="flex-1">
                            <span className="font-bold">{action.type} {action.assetClass}</span>
                        </div>
                        <div className="font-mono text-lg">
                            ${action.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};
