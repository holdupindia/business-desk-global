'use client';

import { useEffect, useState, useCallback } from 'react';
import { BarChart3, SlidersHorizontal, Plus, X, Check } from 'lucide-react';

interface MarketTicker {
  ticker?: string;
  symbol: string;
  value: string;
  change: string;
  isPositive: boolean;
}

const PRESET_MARKETS = [
  { code: '^GSPC', label: 'S&P 500' },
  { code: '^IXIC', label: 'Nasdaq' },
  { code: '^FTSE', label: 'FTSE 100' },
  { code: '^N225', label: 'Nikkei 225' },
  { code: '^NSEI', label: 'Nifty 50' },
  { code: '^BSESN', label: 'Sensex' },
  { code: '^DJI', label: 'Dow Jones' },
  { code: 'GC=F', label: 'Gold' },
  { code: 'BTC-USD', label: 'Bitcoin' },
];

const DEFAULT_CODES = ['^GSPC', '^IXIC', '^FTSE', '^N225'];
const STORAGE_KEY = 'bdg_market_snapshot_codes';

const INITIAL_TICKERS: MarketTicker[] = [
  { ticker: '^GSPC', symbol: 'S&P 500', value: '6,814.20', change: '+0.72%', isPositive: true },
  { ticker: '^IXIC', symbol: 'Nasdaq', value: '21,299.14', change: '+0.91%', isPositive: true },
  { ticker: '^FTSE', symbol: 'FTSE 100', value: '7,577.95', change: '+0.34%', isPositive: true },
  { ticker: '^N225', symbol: 'Nikkei 225', value: '50,323.91', change: '+1.12%', isPositive: true },
];

export default function MarketSnapshotWidget() {
  const [selectedCodes, setSelectedCodes] = useState<string[]>(DEFAULT_CODES);
  const [tickers, setTickers] = useState<MarketTicker[]>(INITIAL_TICKERS);
  const [isLive, setIsLive] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [customInput, setCustomInput] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedCodes(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const fetchLiveMarketData = useCallback(async (codes: string[]) => {
    if (codes.length === 0) return;
    try {
      const res = await fetch(`/api/market-snapshot?symbols=${encodeURIComponent(codes.join(','))}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data?.tickers && Array.isArray(data.tickers)) {
        setTickers(data.tickers);
        setIsLive(true);
      }
    } catch {
      // Fallback to current snapshot on error
    }
  }, []);

  useEffect(() => {
    fetchLiveMarketData(selectedCodes);
    const interval = setInterval(() => fetchLiveMarketData(selectedCodes), 60000);
    return () => clearInterval(interval);
  }, [selectedCodes, fetchLiveMarketData]);

  const updateCodes = (next: string[]) => {
    if (next.length === 0) return;
    setSelectedCodes(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const togglePreset = (code: string) => {
    if (selectedCodes.includes(code)) {
      if (selectedCodes.length === 1) return; // Keep at least 1
      updateCodes(selectedCodes.filter((c) => c !== code));
    } else {
      updateCodes([...selectedCodes, code]);
    }
  };

  const addCustomTicker = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customInput.trim().toUpperCase();
    if (!cleaned || selectedCodes.includes(cleaned)) {
      setCustomInput('');
      return;
    }
    updateCodes([...selectedCodes, cleaned]);
    setCustomInput('');
  };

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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCustomizing((prev) => !prev)}
            title="Customize Markets"
            aria-label="Customize Markets"
            className={`p-1.5 rounded-lg transition-colors ${
              isCustomizing
                ? 'bg-[#800974]/10 text-[#800974]'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100'
            }`}
          >
            <SlidersHorizontal size={15} />
          </button>
          <BarChart3 size={18} className="text-[#800974]" />
        </div>
      </div>

      {isCustomizing && (
        <div className="py-3 border-b border-neutral-100 space-y-2.5">
          <p className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            Select Markets
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_MARKETS.map((preset) => {
              const active = selectedCodes.includes(preset.code);
              return (
                <button
                  key={preset.code}
                  type="button"
                  onClick={() => togglePreset(preset.code)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#800974] text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {active && <Check size={11} />}
                  <span>{preset.label}</span>
                </button>
              );
            })}
            {selectedCodes
              .filter((code) => !PRESET_MARKETS.some((p) => p.code === code))
              .map((customCode) => (
                <button
                  key={customCode}
                  type="button"
                  onClick={() => togglePreset(customCode)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#800974] text-white"
                >
                  <span>{customCode}</span>
                  <X size={11} />
                </button>
              ))}
          </div>

          <form onSubmit={addCustomTicker} className="flex items-center gap-1.5 pt-1">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Add symbol (e.g. AAPL, TSLA)"
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:border-[#800974]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#800974] hover:bg-[#5a0063] rounded-lg transition-colors"
            >
              <Plus size={13} />
              <span>Add</span>
            </button>
          </form>
        </div>
      )}

      <div className="divide-y divide-neutral-100 mt-2">
        {tickers.map((ticker) => {
          const isGreen = ticker.isPositive !== false;
          return (
            <div
              key={ticker.ticker || ticker.symbol}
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
