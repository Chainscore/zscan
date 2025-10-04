'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Transaction } from '@/lib/mock-data';

export default function TransactionsTable() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    // Fetch transactions
    const fetchTransactions = () => {
      fetch('/api/transactions?count=10') // Only fetch 10 transactions
        .then((res) => res.json())
        .then((data) => {
          const sorted = data.sort((a: Transaction, b: Transaction) => b.timestamp - a.timestamp);
          setTransactions(sorted);
        })
        .catch((error) => console.error('Error fetching transactions:', error));
    };

    // Initial fetch
    fetchTransactions();

    // Poll every 45 seconds
    const interval = setInterval(fetchTransactions, 45000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const formatHash = (hash: string) => {
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  };

  return (
    <div className="bg-white border-2 border-[#e5ddd0]">
      <div className="px-6 py-4 border-b-2 border-[#e5ddd0] bg-[#faf8f5]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-bold text-slate-900 flex items-center">
            <span className="flex items-center justify-center w-8 h-8 bg-[#e67e22] mr-3">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </span>
            Latest Transactions
          </h2>
          <Link
            href="/transactions"
            className="px-4 py-2 bg-[#f4b728] text-white text-sm font-semibold hover:bg-[#e09700] transition-colors"
          >
            View All →
          </Link>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-[#e5ddd0]">
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Transaction Hash
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Fee
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Time
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5ddd0]">
            {transactions.map((tx, index) => (
              <tr
                key={`${tx.hash}-${index}`}
                className="hover:bg-[#faf8f5] transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <Link
                      href={`/tx/${tx.hash}`}
                      className="text-sm font-mono text-[#f4b728] hover:text-[#e09700] font-medium transition-colors"
                    >
                      {formatHash(tx.hash)}
                    </Link>
                    <Link
                      href={`/blocks/${tx.blockHeight}`}
                      className="text-xs text-slate-400 hover:text-[#f4b728] mt-0.5 transition-colors"
                    >
                      Block #{tx.blockHeight}
                    </Link>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <div className="text-base font-display font-bold text-[#f4b728]">
                      {tx.value.toFixed(4)} ZEC
                    </div>
                    {tx.isCoinbase && (
                      <div className="text-xs text-slate-500 mt-0.5">⛏️ Mining Reward</div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-full ${
                      tx.type === 'shielded'
                        ? 'bg-[#3d1f47] text-white'
                        : tx.type === 'mixed'
                        ? 'bg-[#e67e22] text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {tx.type === 'shielded' && '🔒 '}
                    {tx.type === 'mixed' && '🔄 '}
                    {tx.type === 'shielded' ? 'Private' : tx.type === 'mixed' ? 'Mixed' : 'Public'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-mono text-slate-600">
                    {tx.fee.toFixed(6)} ZEC
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-slate-600">
                    {formatTime(tx.timestamp)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {transactions.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <p>Loading transactions...</p>
        </div>
      )}
    </div>
  );
}
