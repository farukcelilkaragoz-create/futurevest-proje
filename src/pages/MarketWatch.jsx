import { ArrowUp, ArrowDown, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';

// Mock Data
const INITIAL_DATA = [
    { symbol: 'BIST 100', price: 9250.45, change: 1.24, type: 'index' },
    { symbol: 'USD/TRY', price: 34.15, change: 0.05, type: 'currency' },
    { symbol: 'GOLD (Gr)', price: 2850.00, change: -0.45, type: 'commodity' },
    { symbol: 'ASELSAN', price: 64.20, change: 2.10, type: 'stock' },
    { symbol: 'THYAO', price: 312.50, change: 0.85, type: 'stock' },
    { symbol: 'AKBNK', price: 58.90, change: -1.15, type: 'stock' },
];

export default function MarketWatch() {
    const [data, setData] = useState(INITIAL_DATA);
    const [lastUpdate, setLastUpdate] = useState(new Date());

    // Simulate live data updates
    useEffect(() => {
        const interval = setInterval(() => {
            setData(prev => prev.map(item => {
                const volatility = 0.002; // 0.2% variance
                const change = (Math.random() * volatility * 2) - volatility;
                const newPrice = item.price * (1 + change);
                return {
                    ...item,
                    price: newPrice,
                    change: item.change + (change * 100)
                };
            }));
            setLastUpdate(new Date());
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold">Market Watch</h2>
                <div className="flex items-center gap-2 text-zinc-500 text-sm">
                    <RefreshCw size={14} className="animate-spin-slow" />
                    Live Data • {lastUpdate.toLocaleTimeString()}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.map((item) => (
                    <div key={item.symbol} className="bg-surface p-6 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1">{item.type}</span>
                                <h3 className="text-xl font-bold text-white">{item.symbol}</h3>
                            </div>
                            <div
                                className={`flex items-center gap-1 text-sm font-bold px-2 py-1 rounded ${item.change >= 0 ? 'bg-primary/10 text-primary' : 'bg-danger/10 text-danger'
                                    }`}
                            >
                                {item.change >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                                {Math.abs(item.change).toFixed(2)}%
                            </div>
                        </div>

                        <div className="text-3xl font-mono font-bold text-white">
                            {item.type === 'index' ? '' : item.type === 'currency' ? '₺' : '₺'}
                            {item.price.toFixed(2)}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 p-6 bg-blue-500/5 border border-blue-500/20 rounded-xl text-blue-400 text-sm">
                <strong>Note:</strong> Data is simulated for demonstration purposes.
            </div>
        </div>
    );
}
