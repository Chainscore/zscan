'use client';

import { useEffect, useState } from 'react';

interface BlockchainStats {
  // Block info
  blocks: number;
  best_block_height: number;
  blocks_24h: number;
  
  // Transaction info
  transactions: number;
  transactions_24h: number;
  
  // Network info
  difficulty: number;
  hashrate_24h: string;
  nodes: number;
  
  // Mempool
  mempool_transactions: number;
}

export default function StatsCards() {
  const [stats, setStats] = useState<BlockchainStats | null>(null);

  useEffect(() => {
    // Fetch blockchain stats
    fetch('/api/info')
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((error) => console.error('Error fetching stats:', error));

    // Refresh stats every 30 seconds
    const interval = setInterval(() => {
      fetch('/api/info')
        .then((res) => res.json())
        .then((data) => setStats(data))
        .catch((error) => console.error('Error fetching stats:', error));
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
  };

  const formatZEC = (satoshis: number) => {
    const zec = satoshis / 100000000;
    if (zec >= 1000000) {
      return (zec / 1000000).toFixed(1) + 'M ZEC';
    }
    return zec.toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' ZEC';
  };

  const formatHashrate = (hashrate: string) => {
    const rate = parseFloat(hashrate);
    if (rate >= 1000000000) {
      return (rate / 1000000000).toFixed(1) + ' GH/s';
    }
    if (rate >= 1000000) {
      return (rate / 1000000).toFixed(1) + ' MH/s';
    }
    return rate.toFixed(0) + ' H/s';
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Block Height Card */}
      <div className="bg-white border-2 border-[#e5ddd0] p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-[#f4b728] mb-4">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Block Height
        </div>
        <div className="text-3xl font-display font-bold text-slate-900 tracking-tight">
          {stats?.best_block_height ? stats.best_block_height.toLocaleString() : <span className="text-slate-400">...</span>}
        </div>
        {stats?.blocks_24h && (
          <div className="text-xs text-slate-500 mt-1">
            +{stats.blocks_24h.toLocaleString()} blocks today
          </div>
        )}
      </div>

      {/* Transactions (24h) Card */}
      <div className="bg-white border-2 border-[#e5ddd0] p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-[#e67e22] mb-4">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        </div>
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Transactions (24h)
        </div>
        <div className="text-3xl font-display font-bold text-slate-900 tracking-tight">
          {stats?.transactions_24h ? formatNumber(stats.transactions_24h) : <span className="text-slate-400">...</span>}
        </div>
        {stats?.mempool_transactions !== undefined && (
          <div className="text-xs text-slate-500 mt-1">
            {stats.mempool_transactions} in mempool
          </div>
        )}
      </div>

      {/* Network Hashrate Card */}
      <div className="bg-white border-2 border-[#e5ddd0] p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-[#f4b728] mb-4">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Network Hashrate
        </div>
        <div className="text-3xl font-display font-bold text-slate-900 tracking-tight">
          {stats?.hashrate_24h ? formatHashrate(stats.hashrate_24h) : <span className="text-slate-400">...</span>}
        </div>
        {stats?.nodes && (
          <div className="text-xs text-slate-500 mt-1">
            {stats.nodes.toLocaleString()} nodes
          </div>
        )}
      </div>

      {/* Total Transactions Card */}
      <div className="bg-white border-2 border-[#e5ddd0] p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-[#3d1f47] mb-4">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Total Transactions
        </div>
        <div className="text-3xl font-display font-bold text-slate-900 tracking-tight">
          {stats?.transactions ? formatNumber(stats.transactions) : <span className="text-slate-400">...</span>}
        </div>
        <div className="text-xs text-slate-500 mt-1">
          All-time
        </div>
      </div>
    </div>
  );
}
