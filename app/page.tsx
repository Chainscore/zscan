'use client';

import { useState } from 'react';
import BlocksTable from '@/components/BlocksTable';
import TransactionsTable from '@/components/TransactionsTable';
import StatsCards from '@/components/StatsCards';
import TokenEconomics from '@/components/TokenEconomics';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // TODO: Implement search functionality
      console.log('Searching for:', searchQuery);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f5f0]">
      {/* Combined Header + Hero Section */}
      <header className="bg-[#3d1f47] text-white">
        {/* Top Navigation */}
        <div className="border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo */}
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-10 h-10 bg-[#f4b728]">
                  <span className="text-white text-xl font-bold">Ƶ</span>
                </div>
                <span className="text-2xl font-display font-bold tracking-tight">Ƶscan</span>
              </div>

              {/* Live Status */}
              <div className="flex items-center space-x-2 px-4 py-1.5 bg-emerald-500/10 border border-emerald-400/30">
                <div className="w-2 h-2 bg-emerald-400 animate-pulse"></div>
                <span className="text-sm font-medium text-emerald-400">Live</span>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Section with Search */}
        <div className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl sm:text-6xl font-display font-bold mb-4 tracking-tight">
              Search the Zcash Blockchain
            </h1>
            <p className="text-lg text-white/80 mb-8 font-medium">
              Explore blocks, transactions, and addresses with privacy
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
              <div className="flex items-center bg-white">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by block height, hash, transaction, or address..."
                  className="flex-1 px-6 py-4 text-slate-900 placeholder-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-8 py-4 bg-[#f4b728] text-white font-semibold hover:bg-[#e09700] transition-colors"
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Stats Grid */}
        <StatsCards />

        {/* Tables Section */}
        <div className="space-y-8">
          <BlocksTable />
          <TransactionsTable />
        </div>

        {/* Token Economics Section */}
        <div className="mt-12">
          <TokenEconomics />
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 bg-white border-t border-[#e5ddd0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            <p className="text-sm text-slate-600">
              © 2025 <span className="font-display font-semibold">zscan</span>. Built by Chainscore Labs
            </p>
            <div className="flex items-center space-x-6">
              <a href="#" className="text-sm font-medium text-slate-600 hover:text-[#f4b728] transition-colors">
                API
              </a>
              <a href="#" className="text-sm font-medium text-slate-600 hover:text-[#f4b728] transition-colors">
                Docs
              </a>
              <a href="#" className="text-sm font-medium text-slate-600 hover:text-[#f4b728] transition-colors">
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
