import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 60;

interface TickerConfig {
  symbol: string;
  ticker: string;
  fallbackValue: string;
  fallbackChange: string;
}

const KNOWN_TICKERS: Record<string, TickerConfig> = {
  '^GSPC': { symbol: 'S&P 500', ticker: '^GSPC', fallbackValue: '6,814.20', fallbackChange: '+0.72%' },
  '^IXIC': { symbol: 'Nasdaq', ticker: '^IXIC', fallbackValue: '21,299.14', fallbackChange: '+0.91%' },
  '^FTSE': { symbol: 'FTSE 100', ticker: '^FTSE', fallbackValue: '7,577.95', fallbackChange: '+0.34%' },
  '^N225': { symbol: 'Nikkei 225', ticker: '^N225', fallbackValue: '50,323.91', fallbackChange: '+1.12%' },
  '^NSEI': { symbol: 'Nifty 50', ticker: '^NSEI', fallbackValue: '24,180.50', fallbackChange: '+0.54%' },
  '^BSESN': { symbol: 'Sensex', ticker: '^BSESN', fallbackValue: '79,842.10', fallbackChange: '+0.48%' },
  '^DJI': { symbol: 'Dow Jones', ticker: '^DJI', fallbackValue: '43,910.40', fallbackChange: '+0.39%' },
  'GC=F': { symbol: 'Gold', ticker: 'GC=F', fallbackValue: '2,658.30', fallbackChange: '+0.61%' },
  'BTC-USD': { symbol: 'Bitcoin', ticker: 'BTC-USD', fallbackValue: '96,420.00', fallbackChange: '+1.85%' },
};

const DEFAULT_CODES = ['^GSPC', '^IXIC', '^FTSE', '^N225'];

export async function GET(request: NextRequest) {
  try {
    const symbolsParam = request.nextUrl.searchParams.get('symbols');
    const requestedCodes = symbolsParam
      ? symbolsParam
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 10)
      : DEFAULT_CODES;

    const tracked: TickerConfig[] = requestedCodes.map((raw) => {
      if (KNOWN_TICKERS[raw]) return KNOWN_TICKERS[raw];
      return {
        symbol: raw.replace(/^\^/, ''),
        ticker: raw,
        fallbackValue: '—',
        fallbackChange: '0.00%',
      };
    });

    const fetchPromises = tracked.map(async (item) => {
      try {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(item.ticker)}?interval=1d&range=1d`;
        const res = await fetch(url, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
          next: { revalidate: 60 },
        });

        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        const meta = data?.chart?.result?.[0]?.meta;

        const price = meta?.regularMarketPrice;
        const prevClose = meta?.chartPreviousClose || meta?.previousClose;

        if (price !== undefined && price !== null) {
          const formattedPrice = Number(price).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });

          let formattedChange = item.fallbackChange;
          let isPositive = true;

          if (prevClose) {
            const diffPct = ((price - prevClose) / prevClose) * 100;
            isPositive = diffPct >= 0;
            formattedChange = (isPositive ? '+' : '') + diffPct.toFixed(2) + '%';
          }

          return {
            ticker: item.ticker,
            symbol: item.symbol,
            value: formattedPrice,
            change: formattedChange,
            isPositive,
          };
        }
      } catch (err) {
        console.warn(`Live ticker failed for ${item.symbol}, using fallback:`, err);
      }

      return {
        ticker: item.ticker,
        symbol: item.symbol,
        value: item.fallbackValue,
        change: item.fallbackChange,
        isPositive: !item.fallbackChange.startsWith('-'),
      };
    });

    const tickers = await Promise.all(fetchPromises);

    return NextResponse.json({
      success: true,
      updatedAt: new Date().toISOString(),
      tickers,
    });
  } catch {
    return NextResponse.json({
      success: false,
      tickers: DEFAULT_CODES.map((code) => ({
        ticker: code,
        symbol: KNOWN_TICKERS[code].symbol,
        value: KNOWN_TICKERS[code].fallbackValue,
        change: KNOWN_TICKERS[code].fallbackChange,
        isPositive: true,
      })),
    });
  }
}
