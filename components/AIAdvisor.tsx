
import React, { useState, useEffect } from 'react';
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
    const model = 'gemini-1.5-flash-latest';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [ { role: 'user', parts: [{ text: prompt }] } ],
            generationConfig: { temperature: 0.3 }
        })
    });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Gemini error ${res.status}: ${text}`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('');
    if (!text) throw new Error('No response from Gemini');
    return text as string;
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

    const handleLaunch = async () => {
        setLaunched(true);
        setLoadingInit(true);
        setError(null);
        
        try {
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

Generate exactly 3 relevant, specific questions that a user might want to ask about this portfolio. Format as a simple list with one question per line, no numbering or bullets.`;
            
            const questionsText = await askGemini(questionsPrompt);
            const questions = questionsText.split('\n').filter(q => q.trim().length > 0).slice(0, 3);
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
        void run(q);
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
                        <div className="space-y-3 mb-6">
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
                    )}

                    {!loadingInit && suggestedQuestions.length > 0 && (
                        <>
                            <form onSubmit={onSubmit} className="flex gap-2 mb-4">
                                <input
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    placeholder="Ask the advisor about your portfolio..."
                                    className="flex-1 bg-gray-700 text-gray-100 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                                />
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
