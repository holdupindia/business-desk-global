'use client';

import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface MarketTicker {
  symbol: string;
  value: string;
  change: string;
  isPositive: boolean;
}

const INITIAL_TICKERS: MarketTicker[] = [
  { symbol: 'S&P 500', value: '6,814.20', change: '+0.72%', isPositive: true },
  { symbol: 'Nasdaq', value: '21,299.14', change: '+0.91%', isPositive: true },
  { symbol: 'FTSE 100', value: '7,577.95', change: '+0.34%', isPositive: true },
  { symbol: 'Nikkei 225', value: '50,323.91', change: '+1.12%', isPositive: true },
];

export default function MarketSnapshotWidget() {
  const [tickers, setTickers] = useState<MarketTicker[]>(INITIAL_TICKERS);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    async function fetchLiveMarketData() {
      try {
        const res = await fetch('/api/market-snapshot');
        if (!res.ok) return;
        const data = await res.json();
        if (data?.tickers && Array.isArray(data.tickers)) {
          setTickers(data.tickers);
          setIsLive(true);
        }
      } catch (e) {
        // Fallback to static snapshot on error
      }
    }

    fetchLiveMarketData();

    // Auto-refresh every 60 seconds
    const interval = setInterval(fetchLiveMarketData, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white border border-neutral-200/90 rounded-2xl p-5 shadow-2xs">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-extrabold text-neutral-900">
            Market Snapshot
          </h3>
          {isLive && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider">
              Live
            </span>
          )}
        </div>
        <BarChart3 size={18} className="text-[#70007A]" />
      </div>

      <div className="divide-y divide-neutral-100 mt-2">
        {tickers.map((ticker) => {
          const isGreen = ticker.isPositive !== false;
          return (
            <div
              key={ticker.symbol}
              className="py-2.5 flex items-center justify-between text-xs"
            >
              <span className="font-bold text-neutral-800">{ticker.symbol}</span>
              <div className="flex items-center space-x-3">
                <span className="font-semibold text-neutral-900">{ticker.value}</span>
                <span
                  className={`font-bold flex items-center gap-0.5 ${
                    isGreen ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  <span className="text-[9px]">{isGreen ? '▲' : '▼'}</span>
                  <span>{ticker.change}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
