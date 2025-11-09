export interface Holding {
    name: string;
    symbol: string;
    quantity: number;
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
