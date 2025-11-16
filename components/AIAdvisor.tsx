
import React, { useState } from 'react';
import { Allocation } from '../types';
import { StarIcon } from './IconComponents';

interface AIAdvisorProps {
    totalValue: number;
    currentAllocation: Allocation;
    targetAllocation: Allocation;
}

export const AIAdvisor: React.FC<AIAdvisorProps> = ({ totalValue, currentAllocation, targetAllocation }) => {
    const [launched, setLaunched] = useState(false);

    const handleLaunch = () => {
        setLaunched(true);
    };

    const summary = `Your portfolio of $${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} is currently allocated as ${currentAllocation.stock}% stocks, ${currentAllocation.crypto}% crypto, and ${currentAllocation.retirement}% retirement. Your target is ${targetAllocation.stock}% stocks, ${targetAllocation.crypto}% crypto, and ${targetAllocation.retirement}% retirement.`;

    const suggestedQuestions = [
        "How can I rebalance my portfolio to match my target?",
        "What are the risks associated with my current allocation?",
        "Suggest some alternative allocation strategies."
    ];

    const handleQuestionClick = (question: string) => {
        console.log(`Selected question: ${question}`);
        // Placeholder for future AI chat integration
    };

    return (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-2xl">
            {!launched ? (
                <div className="text-center">
                    <button
                        onClick={handleLaunch}
                        className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform transition-transform duration-200 hover:scale-105 flex items-center justify-center mx-auto"
                    >
                        <StarIcon className="mr-2" />
                        Launch AI Advisor
                    </button>
                </div>
            ) : (
                <div>
                    <h2 className="text-xl font-bold mb-4 text-gray-300">AI Advisor</h2>
                    <p className="text-gray-400 mb-6">{summary}</p>
                    <div className="space-y-3">
                        {suggestedQuestions.map((q, i) => (
                            <button
                                key={i}
                                onClick={() => handleQuestionClick(q)}
                                className="w-full text-left p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors duration-200 text-gray-300"
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
