
import React, { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Allocation } from '../types';
import { StarIcon } from './IconComponents';

interface AIAdvisorProps {
    totalValue: number;
    currentAllocation: Allocation;
    targetAllocation: Allocation;
}

async function askGemini(prompt: string): Promise<string> {
    const apiKey = process.env.GEMINI_API_KEY as any;
    if (!apiKey) throw new Error('Missing GEMINI_API_KEY. Set it in .env.local and restart the dev server.');
    
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3 }
    });
    
    const response = await result.response;
    const text = response.text();
    
    if (!text) throw new Error('No response from Gemini');
    return text;
}

export const AIAdvisor: React.FC<AIAdvisorProps> = ({ totalValue, currentAllocation, targetAllocation }) => {
    const [launched, setLaunched] = useState(false);
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [loadingQuestion, setLoadingQuestion] = useState(false);
    const [loadingInit, setLoadingInit] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [summary, setSummary] = useState('');
    const [displayedSummary, setDisplayedSummary] = useState('');
    const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
    const [isUserTyping, setIsUserTyping] = useState(false);

    const handleLaunch = async () => {
        setLaunched(true);
        setLoadingInit(true);
        setError(null);
        
        try {
            const apiKey = process.env.GEMINI_API_KEY;
            
            // Demo mode - use hardcoded questions if no API key
            if (!apiKey) {
                setSummary(`Your portfolio has a total value of $${totalValue.toFixed(2)} with ${currentAllocation.stock}% in stocks, ${currentAllocation.crypto}% in crypto, and ${currentAllocation.retirement}% in retirement accounts. The target allocation aims for ${targetAllocation.stock}% stocks, ${targetAllocation.crypto}% crypto, and ${targetAllocation.retirement}% retirement.`);
                
                setSuggestedQuestions([
                    'What are the benefits of my current allocation?',
                    'How should I rebalance to reach my target allocation?',
                    'What are the risks of my current portfolio mix?',
                    'Should I adjust my retirement allocation percentage?',
                    'How does market volatility affect my diversification?'
                ]);
                
                setIsTyping(true);
                setLoadingInit(false);
                return;
            }
            
            // Generate AI summary
            const summaryPrompt = `Given this portfolio information:
- Total value: $${totalValue.toFixed(2)}
- Current allocation: ${currentAllocation.stock}% stocks, ${currentAllocation.crypto}% crypto, ${currentAllocation.retirement}% retirement
- Target allocation: ${targetAllocation.stock}% stocks, ${targetAllocation.crypto}% crypto, ${targetAllocation.retirement}% retirement

Provide a brief, engaging 2-3 sentence summary of the portfolio situation. Be concise and professional.`;
            
            const summaryText = await askGemini(summaryPrompt);
            setSummary(summaryText);
            
            // Generate suggested questions
            const questionsPrompt = `Given this portfolio information:
- Total value: $${totalValue.toFixed(2)}
- Current allocation: ${currentAllocation.stock}% stocks, ${currentAllocation.crypto}% crypto, ${currentAllocation.retirement}% retirement
- Target allocation: ${targetAllocation.stock}% stocks, ${targetAllocation.crypto}% crypto, ${targetAllocation.retirement}% retirement

Generate exactly 5 relevant, specific questions that a user might want to ask about this portfolio. Format as a simple list with one question per line, no numbering or bullets.`;
            
            const questionsText = await askGemini(questionsPrompt);
            const questions = questionsText.split('\n').filter(q => q.trim().length > 0).slice(0, 5);
            setSuggestedQuestions(questions);
            
            // Start typing animation
            setIsTyping(true);
        } catch (e: any) {
            setError(e?.message || 'Failed to initialize AI Advisor');
        } finally {
            setLoadingInit(false);
        }
    };

    // Typing animation effect
    useEffect(() => {
        if (isTyping && summary) {
            let currentIndex = 0;
            setDisplayedSummary('');
            
            const typingInterval = setInterval(() => {
                if (currentIndex < summary.length) {
                    setDisplayedSummary(summary.slice(0, currentIndex + 1));
                    currentIndex++;
                } else {
                    setIsTyping(false);
                    clearInterval(typingInterval);
                }
            }, 20); // Adjust speed here (lower = faster)
            
            return () => clearInterval(typingInterval);
        }
    }, [isTyping, summary]);

    // Cycle through suggested prompts
    useEffect(() => {
        if (!isUserTyping && suggestedQuestions.length > 0 && !loadingInit) {
            const cycleInterval = setInterval(() => {
                setCurrentPromptIndex((prevIndex) => (prevIndex + 1) % suggestedQuestions.length);
            }, 3000); // Change prompt every 3 seconds
            
            return () => clearInterval(cycleInterval);
        }
    }, [isUserTyping, suggestedQuestions.length, loadingInit]);

    const run = async (q: string) => {
        const date = new Date().toISOString().slice(0, 10);
        const context = [
            `Date: ${date}`,
            `Total value: $${totalValue.toFixed(2)}`,
            `Current allocation: stocks ${currentAllocation.stock}%, crypto ${currentAllocation.crypto}%, retirement ${currentAllocation.retirement}%`,
            `Target allocation: stocks ${targetAllocation.stock}%, crypto ${targetAllocation.crypto}%, retirement ${targetAllocation.retirement}%`,
            'Provide concise, practical advice. Do not give tax or legal advice.'
        ].join('\n');
        const prompt = `${context}\n\nUser question: ${q}`;
        setLoadingQuestion(true);
        setError(null);
        setAnswer('');
        try {
            const apiKey = process.env.GEMINI_API_KEY;
            
            // Demo mode response
            if (!apiKey) {
                await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
                setAnswer(`This is a demo response. To get real AI-powered advice, please set up the GEMINI_API_KEY environment variable. Your question was: "${q}"\n\nIn a production environment, the AI would analyze your portfolio and provide personalized investment advice based on your current and target allocations.`);
                setLoadingQuestion(false);
                return;
            }
            
            const resp = await askGemini(prompt);
            setAnswer(resp);
        } catch (e: any) {
            setError(e?.message || 'Failed to get response');
        } finally {
            setLoadingQuestion(false);
        }
    };

    const handleQuestionClick = (q: string) => {
        setQuestion(q);
        setIsUserTyping(true);
        void run(q);
    };

    const handleQuestionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQuestion(value);
        setIsUserTyping(value.length > 0);
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (question.trim()) void run(question.trim());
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
                    {loadingInit && <p className="text-gray-400 mb-6">Initializing AI Advisor...</p>}
                    {error && !loadingInit && <p className="text-red-400 mb-6">{error}</p>}
                    {(displayedSummary || isTyping) && (
                        <p className="text-gray-400 mb-6">
                            {displayedSummary}
                            {isTyping && <span className="animate-pulse">|</span>}
                        </p>
                    )}

                    {!loadingInit && suggestedQuestions.length > 0 && (
                        <>
                            <form onSubmit={onSubmit} className="flex gap-2 mb-4 relative">
                                <div className="flex-1 relative bg-gray-700 rounded-lg">
                                    <input
                                        value={question}
                                        onChange={handleQuestionChange}
                                        className="w-full text-gray-100 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 relative z-10 bg-transparent"
                                        style={{ caretColor: 'white' }}
                                    />
                                    {!isUserTyping && (
                                        <div className="absolute inset-0 flex items-center px-3 pointer-events-none overflow-hidden">
                                            <span
                                                key={currentPromptIndex}
                                                className="text-gray-500 truncate animate-fade-in"
                                            >
                                                {suggestedQuestions[currentPromptIndex]}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    disabled={loadingQuestion}
                                    className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg"
                                >
                                    Ask
                                </button>
                            </form>

                            {loadingQuestion && <p className="text-sm text-gray-400">Thinking...</p>}
                            {answer && (
                                <div className="mt-4 p-4 bg-gray-700 rounded-lg whitespace-pre-wrap text-gray-100">
                                    {answer}
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
};
