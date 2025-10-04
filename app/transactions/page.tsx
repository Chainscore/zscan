'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';

interface Transaction {
  hash: string;
  blockHeight: number;
  timestamp: number;
  inputCount: number;
  outputCount: number;
  value: number;
  fee: number;
  type: 'transparent' | 'shielded' | 'mixed';
  isCoinbase: boolean;
  size: number;
}

const TXS_PER_PAGE = 25;

function TransactionsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentPage = parseInt(searchParams.get('page') || '1');
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalTxCount, setTotalTxCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        
        // Fetch blockchain info to get total transaction count estimate
        const infoRes = await fetch('/api/info');
        const info = await infoRes.json();
        const estimatedTxCount = info.blocks * 2; // Rough estimate: 2 tx per block
        setTotalTxCount(estimatedTxCount);
        
        // Fetch transactions for current page
        const offset = (currentPage - 1) * TXS_PER_PAGE;
        const txRes = await fetch(`/api/transactions?count=${TXS_PER_PAGE}&offset=${offset}`);
        const txData = await txRes.json();
        
        setTransactions(txData.sort((a: Transaction, b: Transaction) => b.timestamp - a.timestamp));
      } catch (error) {
        console.error('Error fetching transactions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [currentPage]);

  const totalPages = Math.ceil(totalTxCount / TXS_PER_PAGE);

  const formatTime = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const formatHash = (hash: string) => {
    return `${hash.slice(0, 12)}...${hash.slice(-10)}`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'shielded':
        return 'bg-[#3d1f47] text-white';
      case 'mixed':
        return 'bg-[#e67e22] text-white';
      case 'transparent':
        return 'bg-slate-500 text-white';
      default:
        return 'bg-slate-400 text-white';
    }
  };

  const goToPage = (page: number) => {
    router.push(`/transactions?page=${page}`);
  };

  const getPaginationRange = () => {
    const range: (number | string)[] = [];
    const delta = 2;

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        range.push(i);
      }
    } else {
      range.push(1);

      let start = Math.max(2, currentPage - delta);
      let end = Math.min(totalPages - 1, currentPage + delta);

      if (start > 2) {
        range.push('...');
      }

      for (let i = start; i <= end; i++) {
        range.push(i);
      }

      if (end < totalPages - 1) {
        range.push('...');
      }

      range.push(totalPages);
    }

    return range;
  };

  return (
    <div className="min-h-screen bg-[#f8f5f0]">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">All Transactions</h1>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Link href="/" className="hover:text-[#f4b728]">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">Transactions</span>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="bg-white border-2 border-[#e5ddd0] p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Showing Transactions
              </div>
              <div className="text-lg font-bold text-slate-900">
                {((currentPage - 1) * TXS_PER_PAGE + 1).toLocaleString()} - {Math.min(currentPage * TXS_PER_PAGE, totalTxCount).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Total Transactions (Est.)
              </div>
              <div className="text-lg font-bold text-slate-900">
                {totalTxCount.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Page
              </div>
              <div className="text-lg font-bold text-slate-900">
                {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white border-2 border-[#e5ddd0]">
          <div className="px-6 py-4 border-b-2 border-[#e5ddd0] bg-[#faf8f5]">
            <h2 className="text-lg font-display font-bold text-slate-900 flex items-center">
              <span className="flex items-center justify-center w-8 h-8 bg-[#e67e22] mr-3">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </span>
              Zcash Transactions
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-[#f4b728] border-t-transparent animate-spin mx-auto mb-4"></div>
                <p className="text-slate-600 font-medium">Loading transactions...</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#e5ddd0]">
                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Transaction Hash
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Block
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Value
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Fee
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5ddd0]">
                  {transactions.map((tx, index) => (
                    <tr key={`${tx.hash}-${index}`} className="hover:bg-[#faf8f5] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <Link
                            href={`/tx/${tx.hash}`}
                            className="text-sm font-mono text-[#f4b728] hover:text-[#e09700] font-medium transition-colors"
                          >
                            {formatHash(tx.hash)}
                          </Link>
                          <div className="text-xs text-slate-400 mt-0.5">{formatTime(tx.timestamp)}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-600">{formatDate(tx.timestamp)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/blocks/${tx.blockHeight}`}
                          className="text-sm font-semibold text-[#f4b728] hover:text-[#e09700] transition-colors"
                        >
                          #{tx.blockHeight.toLocaleString()}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <span className={`px-2 py-1 text-xs font-bold uppercase ${getTypeColor(tx.type)}`}>
                            {tx.type}
                          </span>
                          {tx.isCoinbase && (
                            <span className="px-2 py-1 bg-[#f4b728] text-white text-xs font-bold uppercase">
                              Coinbase
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="text-sm font-semibold text-slate-900">
                          {tx.value.toFixed(4)} ZEC
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-600">
                          {tx.fee.toFixed(6)} ZEC
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white border-2 border-[#e5ddd0] text-slate-900 font-semibold hover:bg-[#faf8f5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                ← Previous
              </button>
            </div>

            <div className="flex items-center gap-1">
              {getPaginationRange().map((page, idx) =>
                page === '...' ? (
                  <span key={`ellipsis-${idx}`} className="px-3 py-2 text-slate-400">
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    onClick={() => goToPage(page as number)}
                    className={`px-4 py-2 font-semibold border-2 transition-colors ${
                      currentPage === page
                        ? 'bg-[#f4b728] border-[#f4b728] text-white'
                        : 'bg-white border-[#e5ddd0] text-slate-900 hover:bg-[#faf8f5]'
                    }`}
                  >
                    {page}
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white border-2 border-[#e5ddd0] text-slate-900 font-semibold hover:bg-[#faf8f5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 bg-white border-t-2 border-[#e5ddd0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            <p className="text-sm text-slate-600">
              © 2025 <span className="font-display font-semibold">zscan</span>. Built by Chainscore Labs
            </p>
            <div className="flex items-center space-x-6">
              <Link href="/" className="text-sm font-medium text-slate-600 hover:text-[#f4b728] transition-colors">
                Home
              </Link>
              <a href="#" className="text-sm font-medium text-slate-600 hover:text-[#f4b728] transition-colors">
                API
              </a>
              <a href="https://github.com" className="text-sm font-medium text-slate-600 hover:text-[#f4b728] transition-colors">
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f8f5f0] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#f4b728] border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </div>
    }>
      <TransactionsContent />
    </Suspense>
  );
}
