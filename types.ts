
export interface Holding {
    name: string;
    symbol: string;
    shares: number;
    price: number;
    averageCost: number;
    totalReturn: number;
    equity: number;
}

export interface Allocation {
    stock: number;
    crypto: number;
    retirement: number;
}

export interface ReallocationAction {
    type: 'BUY' | 'SELL' | 'ADJUST';
    assetClass: 'Stocks' | 'Crypto' | 'Retirement';
    amount: number;
}

export interface GeminiAdviceResponse {
    summary: string;
    actions: ReallocationAction[];
}
