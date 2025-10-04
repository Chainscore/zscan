'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';

interface Block {
  height: number;
  hash: string;
  timestamp: number;
  transactions: number;
  size: number;
  difficulty: number;
  version: number;
}

const BLOCKS_PER_PAGE = 25;

function BlocksContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentPage = parseInt(searchParams.get('page') || '1');
  
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [currentHeight, setCurrentHeight] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlocks = async () => {
      try {
        setLoading(true);
        
        // Fetch current block height
        const infoRes = await fetch('/api/info');
        const info = await infoRes.json();
        const latestHeight = info.best_block_height || info.blocks;
        setCurrentHeight(latestHeight);
        
        // Calculate which blocks to fetch based on pagination
        const startHeight = latestHeight - ((currentPage - 1) * BLOCKS_PER_PAGE);
        
        // Fetch blocks
        const blocksRes = await fetch(`/api/blocks?count=${BLOCKS_PER_PAGE}&from=${startHeight}`);
        const blocksData = await blocksRes.json();
        
        setBlocks(blocksData.sort((a: Block, b: Block) => b.height - a.height));
      } catch (error) {
        console.error('Error fetching blocks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlocks();
  }, [currentPage]);

  const totalPages = Math.ceil(currentHeight / BLOCKS_PER_PAGE);
  const startBlock = currentHeight - ((currentPage - 1) * BLOCKS_PER_PAGE);
  const endBlock = Math.max(startBlock - BLOCKS_PER_PAGE + 1, 0);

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
    let num_starting_zeros = 0;
    for (let i = 0; i < hash.length; i++) {
      if (hash[i] === '0') {
        num_starting_zeros += 1;
      } else {
        break;
      }
    }
    return (
      <>
        0<sub>{num_starting_zeros}</sub>
        {hash.slice(num_starting_zeros, num_starting_zeros + 6)}...{hash.slice(-6)}
      </>
    );
  };

  const formatSize = (bytes: number) => {
    return `${(bytes / 1024).toFixed(1)} KB`;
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

  const goToPage = (page: number) => {
    router.push(`/blocks?page=${page}`);
  };

  const getPaginationRange = () => {
    const range: (number | string)[] = [];
    const delta = 2; // Pages to show before and after current page

    if (totalPages <= 7) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        range.push(i);
      }
    } else {
      // Always show first page
      range.push(1);

      // Calculate start and end of range around current page
      let start = Math.max(2, currentPage - delta);
      let end = Math.min(totalPages - 1, currentPage + delta);

      // Add ellipsis after first page if needed
      if (start > 2) {
        range.push('...');
      }

      // Add pages around current page
      for (let i = start; i <= end; i++) {
        range.push(i);
      }

      // Add ellipsis before last page if needed
      if (end < totalPages - 1) {
        range.push('...');
      }

      // Always show last page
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
          <h1 className="text-2xl font-bold text-slate-900 mb-2">All Blocks</h1>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Link href="/" className="hover:text-[#f4b728]">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">Blocks</span>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="bg-white border-2 border-[#e5ddd0] p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Showing Blocks
              </div>
              <div className="text-lg font-bold text-slate-900">
                #{endBlock.toLocaleString()} to #{startBlock.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Total Blocks
              </div>
              <div className="text-lg font-bold text-slate-900">
                {currentHeight.toLocaleString()}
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

        {/* Blocks Table */}
        <div className="bg-white border-2 border-[#e5ddd0]">
          <div className="px-6 py-4 border-b-2 border-[#e5ddd0] bg-[#faf8f5]">
            <h2 className="text-lg font-display font-bold text-slate-900 flex items-center">
              <span className="flex items-center justify-center w-8 h-8 bg-[#f4b728] mr-3">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </span>
              Zcash Blocks
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-[#f4b728] animate-spin mx-auto mb-4"></div>
                <p className="text-slate-600 font-medium">Loading blocks...</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#e5ddd0]">
                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Block
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Mined On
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
                    <tr key={`${block.height}-${index}`} className="hover:bg-[#faf8f5] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <Link
                            href={`/blocks/${block.height}`}
                            className="text-base font-display font-bold text-[#f4b728] hover:text-[#e09700] transition-colors"
                          >
                            #{block.height.toLocaleString()}
                          </Link>
                          <div className="text-xs text-slate-400 mt-0.5">{formatTime(block.timestamp)}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-600">{formatDate(block.timestamp)}</div>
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
                        <div className="text-sm font-medium text-slate-600">{formatSize(block.size)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-mono text-slate-500">{formatHash(block.hash)}</div>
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

export default function BlocksPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f8f5f0] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#f4b728] border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </div>
    }>
      <BlocksContent />
    </Suspense>
  );
}
