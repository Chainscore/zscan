'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Block } from '@/lib/mock-data';

export default function BlocksTable() {
  const [blocks, setBlocks] = useState<Block[]>([]);

  useEffect(() => {
    // Fetch blocks
    const fetchBlocks = () => {
      fetch('/api/blocks?count=5') // Only fetch 5 blocks
        .then((res) => res.json())
        .then((data) => {
          const sorted = data.sort((a: Block, b: Block) => b.height - a.height);
          setBlocks(sorted);
        })
        .catch((error) => console.error('Error fetching blocks:', error));
    };

    // Initial fetch
    fetchBlocks();

    // Poll every 60 seconds (Zcash blocks are ~75s)
    const interval = setInterval(fetchBlocks, 60000);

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
    let num_starting_zeros = 0
    for (let i = 0; i < hash.length; i++) {
        if (hash[i] === '0') {
            num_starting_zeros += 1
        } else {
            break
        }
    }
    // 0(subscript){num_starting_zeros}hash
    return <>
      0<sub>{num_starting_zeros}</sub>{hash.slice(num_starting_zeros, num_starting_zeros +6)}...{hash.slice(-6)}
    </>
  };

  const formatSize = (bytes: number) => {
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="bg-white border-2 border-[#e5ddd0]">
      <div className="px-6 py-4 border-b-2 border-[#e5ddd0] bg-[#faf8f5]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-bold text-slate-900 flex items-center">
            <span className="flex items-center justify-center w-8 h-8 bg-[#f4b728] mr-3">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </span>
            Latest Blocks
          </h2>
          <Link
            href="/blocks"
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
                Block
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Transactions
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Size
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                Hash
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5ddd0]">
            {blocks.map((block, index) => (
              <tr
                key={`${block.height}-${index}`}
                className="hover:bg-[#faf8f5] transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <Link 
                      href={`/blocks/${block.height}`}
                      className="text-base font-display font-bold text-[#f4b728] hover:text-[#e09700] transition-colors"
                    >
                      #{block.height}
                    </Link>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {formatTime(block.timestamp)}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-slate-600">
                    {new Date(block.timestamp).toLocaleTimeString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg font-display font-bold text-slate-900">
                      {block.transactions}
                    </span>
                    <span className="text-xs text-slate-500">txs</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-slate-600">
                    {formatSize(block.size)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-mono text-slate-500">
                    {formatHash(block.hash)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {blocks.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <p>Loading blocks...</p>
        </div>
      )}
    </div>
  );
}
