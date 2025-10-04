'use client';

import { useEffect, useState } from 'react';

interface TokenEconomics {
  market_price_usd: number;
  market_price_usd_change_24h_percentage: number;
  market_cap_usd: number;
  circulation: number;
  volume_24h: number;
  market_price_btc: number;
}

export default function TokenEconomics() {
  const [data, setData] = useState<TokenEconomics | null>(null);

  useEffect(() => {
    // Fetch token economics data
    const fetchData = () => {
      fetch('/api/info')
        .then((res) => res.json())
        .then((info) => setData(info))
        .catch((error) => console.error('Error fetching token economics:', error));
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatZEC = (satoshis: number) => {
    const zec = satoshis;
    return zec.toString();
  };

  const formatVolume = (satoshis: number) => {
    const zec = satoshis / 100000000;
    if (zec >= 1000000) {
      return (zec / 1000000).toFixed(2) + 'M';
    }
    return zec.toLocaleString(undefined, { maximumFractionDigits: 0 });
  };

  const formatMarketCap = (cap: number) => {
    if (cap >= 1000000000) {
      return '$' + (cap / 1000000000).toFixed(2) + 'B';
    }
    if (cap >= 1000000) {
      return '$' + (cap / 1000000).toFixed(2) + 'M';
    }
    return '$' + cap.toLocaleString();
  };

  return (
    <div className="bg-gradient-to-r from-[#3d1f47] via-[#4a2555] to-[#3d1f47] p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="flex items-center justify-center w-10 h-10 bg-[#f4b728] rounded">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-white">
          $ZEC Token
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Price */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-5 hover:bg-white/10 transition-colors">
          <div className="text-xs font-medium text-white/60 uppercase tracking-wider mb-3">
            Current Price
          </div>
          <div className="text-3xl font-bold text-white mb-2">
            {data?.market_price_usd ? `$${data.market_price_usd.toFixed(2)}` : <span className="text-white/40">...</span>}
          </div>
          {data?.market_price_usd_change_24h_percentage !== undefined && (
            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${
              data.market_price_usd_change_24h_percentage >= 0 
                ? 'bg-green-500/20 text-green-300' 
                : 'bg-red-500/20 text-red-300'
            }`}>
              {data.market_price_usd_change_24h_percentage >= 0 ? '▲' : '▼'} 
              {Math.abs(data.market_price_usd_change_24h_percentage).toFixed(2)}% <span className="text-white/40">24h</span>
            </div>
          )}
          {data?.market_price_btc && (
            <div className="text-xs text-white/40 mt-2">
              ≈ {(data.market_price_btc * 100000000).toFixed(0)} sats
            </div>
          )}
        </div>

        {/* Market Cap */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-5 hover:bg-white/10 transition-colors">
          <div className="text-xs font-medium text-white/60 uppercase tracking-wider mb-3">
            Market Cap
          </div>
          <div className="text-3xl font-bold text-white mb-2">
            {data?.market_cap_usd ? formatMarketCap(data.market_cap_usd) : <span className="text-white/40">...</span>}
          </div>
          <div className="text-xs text-white/50">
            Total market valuation
          </div>
        </div>

        {/* Circulating Supply */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-5 hover:bg-white/10 transition-colors">
          <div className="text-xs font-medium text-white/60 uppercase tracking-wider mb-3">
            Circulating Supply
          </div>
          <div className="text-3xl font-bold text-white mb-2">
            {data?.circulation ? (
              <>
                {formatZEC(data.circulation)}
                <span className="text-lg text-white/60 ml-1.5">ZEC</span>
              </>
            ) : (
              <span className="text-white/40">...</span>
            )}
          </div>
          <div className="text-xs text-white/50">
            Total coins in circulation
          </div>
        </div>

        {/* 24h Volume */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-5 hover:bg-white/10 transition-colors">
          <div className="text-xs font-medium text-white/60 uppercase tracking-wider mb-3">
            Volume (24h)
          </div>
          <div className="text-3xl font-bold text-white mb-2">
            {data?.volume_24h ? (
              <>
                {formatVolume(data.volume_24h)}
                <span className="text-lg text-white/60 ml-1.5">ZEC</span>
              </>
            ) : (
              <span className="text-white/40">...</span>
            )}
          </div>
          <div className="text-xs text-white/50">
            Transaction volume today
          </div>
        </div>
      </div>

      {/* Additional info bar */}
      {data && data.circulation && (
        <div className="mt-6 pt-5 border-t border-white/10">
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div>
              <span className="text-white/50">Supply Progress:</span>{' '}
              <span className="text-white/90 font-semibold">
                {((data.circulation / 21000000) * 100).toFixed(2)}%
              </span>
              <span className="text-white/40 ml-1">of 21M max</span>
            </div>
            {data.market_price_usd && (
              <div>
                <span className="text-white/50">Fully Diluted Cap:</span>{' '}
                <span className="text-white/90 font-semibold">
                  {formatMarketCap(21000000 * data.market_price_usd)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
