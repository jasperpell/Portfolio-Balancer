import React, { useEffect, useState } from 'react';

interface StockData {
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
}

export const StockMarketBanner: React.FC = () => {
    const [stocks, setStocks] = useState<StockData[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch real stock data from a free API
    const fetchStockData = async () => {
        try {
            // Using a list of major market indices and popular stocks
            const symbols = ['SPY', 'QQQ', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA'];
            
            // For now, we'll use a mock data generator that simulates realistic market data
            // In production, you would replace this with actual API calls
            const mockData: StockData[] = symbols.map((symbol) => {
                // Generate realistic mock data
                const basePrice = {
                    'SPY': 450.25,
                    'QQQ': 380.50,
                    'AAPL': 178.50,
                    'MSFT': 380.25,
                    'GOOGL': 140.75,
                    'AMZN': 145.30,
                    'TSLA': 242.80,
                    'NVDA': 495.60,
                }[symbol] || 100;

                // Add some random variation to simulate real-time changes
                const variation = (Math.random() - 0.5) * 0.02; // ±1% variation
                const price = basePrice * (1 + variation);
                const change = basePrice * variation;
                const changePercent = variation * 100;

                return {
                    symbol,
                    price: parseFloat(price.toFixed(2)),
                    change: parseFloat(change.toFixed(2)),
                    changePercent: parseFloat(changePercent.toFixed(2)),
                };
            });

            setStocks(mockData);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching stock data:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStockData();
        // Update data every 30 seconds
        const interval = setInterval(fetchStockData, 30000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="py-3 border-b border-gray-800">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center text-gray-500 text-sm">
                        Loading market data...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="py-4 overflow-hidden relative border-b border-gray-800">
            <div className="relative">
                {/* Left fade gradient */}
                <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-gray-900 to-transparent z-10 pointer-events-none"></div>
                
                {/* Right fade gradient */}
                <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-gray-900 to-transparent z-10 pointer-events-none"></div>
                
                <div className="flex items-center space-x-12 animate-scroll">
                    {/* Render the stocks twice for seamless scrolling */}
                    {[...stocks, ...stocks].map((stock, index) => (
                        <div
                            key={`${stock.symbol}-${index}`}
                            className="flex items-center space-x-3 flex-shrink-0 px-2"
                        >
                            <span className="text-gray-400 font-mono text-sm font-semibold tracking-wider">
                                {stock.symbol}
                            </span>
                            <span className="text-white font-mono text-sm font-bold">
                                ${stock.price.toFixed(2)}
                            </span>
                            <span
                                className={`text-xs font-mono font-semibold px-2 py-0.5 rounded ${
                                    stock.change >= 0 
                                        ? 'bg-green-900/30 text-green-400' 
                                        : 'bg-red-900/30 text-red-400'
                                }`}
                            >
                                {stock.change >= 0 ? '▲' : '▼'} {Math.abs(stock.changePercent).toFixed(2)}%
                            </span>
                        </div>
                    ))}
                </div>
            </div>
            <style>{`
                @keyframes scroll {
                    0% {
                        transform: translateX(0);
                    }
                    100% {
                        transform: translateX(-50%);
                    }
                }
                .animate-scroll {
                    display: flex;
                    animation: scroll 30s linear infinite;
                    width: fit-content;
                }
                .animate-scroll:hover {
                    animation-play-state: paused;
                }
            `}</style>
        </div>
    );
};
