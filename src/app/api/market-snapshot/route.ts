import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 60; // Cache for 60 seconds

interface TickerConfig {
  symbol: string;
  ticker: string;
  fallbackValue: string;
  fallbackChange: string;
}

const TRACKED_INDICES: TickerConfig[] = [
  { symbol: 'S&P 500', ticker: '^GSPC', fallbackValue: '6,814.20', fallbackChange: '+0.72%' },
  { symbol: 'Nasdaq', ticker: '^IXIC', fallbackValue: '21,299.14', fallbackChange: '+0.91%' },
  { symbol: 'FTSE 100', ticker: '^FTSE', fallbackValue: '7,577.95', fallbackChange: '+0.34%' },
  { symbol: 'Nikkei 225', ticker: '^N225', fallbackValue: '50,323.91', fallbackChange: '+1.12%' },
];

export async function GET() {
  try {
    const fetchPromises = TRACKED_INDICES.map(async (item) => {
      try {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(item.ticker)}?interval=1d&range=1d`;
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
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
  } catch (error) {
    return NextResponse.json({
      success: false,
      tickers: TRACKED_INDICES.map((i) => ({
        symbol: i.symbol,
        value: i.fallbackValue,
        change: i.fallbackChange,
        isPositive: true,
      })),
    });
  }
}
