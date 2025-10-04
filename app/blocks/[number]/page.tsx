'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';

interface BlockDetails {
  height: number;
  hash: string;
  timestamp: number;
  transactions: number;
  size: number;
  difficulty: number;
  version: number;
  confirmations?: number;
  bits?: string;
  merkleRoot?: string;
  chainwork?: string;
  nonce?: string;
  previousBlockHash?: string;
  nextBlockHash?: string;
}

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

export default function BlockPage() {
  const params = useParams();
  const router = useRouter();
  const blockNumber = params.number as string;
  
  const [block, setBlock] = useState<BlockDetails | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlockDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch block details
        const blockRes = await fetch(`/api/blocks/${blockNumber}`);
        if (!blockRes.ok) {
          throw new Error('Block not found');
        }
        const blockData = await blockRes.json();
        setBlock(blockData);

        // Fetch transactions in this block
        const txRes = await fetch(`/api/blocks/${blockNumber}/transactions`);
        if (txRes.ok) {
          const txData = await txRes.json();
          setTransactions(txData);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load block details');
      } finally {
        setLoading(false);
      }
    };

    if (blockNumber) {
      fetchBlockDetails();
    }
  }, [blockNumber]);

  const formatHash = (hash: string, length: number = 16) => {
    if (hash.length <= length * 2) return hash;
    return `${hash.substring(0, length)}...${hash.substring(hash.length - length)}`;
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

  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds} second${seconds !== 1 ? 's' : ''} ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  const getTransactionTypeColor = (type: string) => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f5f0]">
        <header className="bg-[#3d1f47] text-white py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link href="/" className="inline-flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <div className="flex items-center justify-center w-10 h-10 bg-[#f4b728]">
                <span className="text-white text-xl font-bold">Ƶ</span>
              </div>
              <span className="text-2xl font-display font-bold tracking-tight">Ƶscan</span>
            </Link>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#f4b728] animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600 font-medium">Loading block details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !block) {
    return (
      <div className="min-h-screen bg-[#f8f5f0]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white border-2 border-red-200 p-8 text-center">
            <div className="text-red-600 text-6xl mb-4">⚠</div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Block Not Found</h2>
            <p className="text-slate-600 mb-6">{error || 'The requested block could not be found.'}</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-[#f4b728] text-white font-semibold hover:bg-[#e09700] transition-colors"
            >
              Back to Explorer
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f5f0]">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Details for the Zcash block #{block.height.toLocaleString()}
          </h1>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Link href="/" className="hover:text-[#f4b728]">Home</Link>
            <span>/</span>
            <Link href="/#blocks" className="hover:text-[#f4b728]">Blocks</Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">#{block.height.toLocaleString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Block Information */}
            <div className="bg-white border-2 border-[#e5ddd0]">
              <div className="border-b-2 border-[#e5ddd0] p-4 bg-slate-50">
                <h2 className="font-bold text-slate-900">Block Information</h2>
              </div>
              <div className="p-6 space-y-4">
                {/* Hash */}
                <div className="grid grid-cols-4 gap-4 py-3 border-b border-slate-200">
                  <div className="text-sm font-bold text-slate-600">Hash</div>
                  <div className="col-span-3 font-mono text-sm text-slate-900 break-all">
                    {block.hash}
                  </div>
                </div>

                {/* Mined on */}
                <div className="grid grid-cols-4 gap-4 py-3 border-b border-slate-200">
                  <div className="text-sm font-bold text-slate-600">Mined on</div>
                  <div className="col-span-3">
                    <div className="text-sm text-slate-900">{formatDate(block.timestamp)}</div>
                    <div className="text-xs text-slate-500 mt-1">({formatTimeAgo(block.timestamp)})</div>
                  </div>
                </div>

                {/* Height */}
                <div className="grid grid-cols-4 gap-4 py-3 border-b border-slate-200">
                  <div className="text-sm font-bold text-slate-600">Height</div>
                  <div className="col-span-3 text-sm text-slate-900 font-semibold">
                    {block.height.toLocaleString()}
                  </div>
                </div>

                {/* Transaction count */}
                <div className="grid grid-cols-4 gap-4 py-3 border-b border-slate-200">
                  <div className="text-sm font-bold text-slate-600">Transaction count</div>
                  <div className="col-span-3 text-sm text-slate-900 font-semibold">
                    {block.transactions}
                  </div>
                </div>

                {/* Confirmations */}
                {block.confirmations !== undefined && (
                  <div className="grid grid-cols-4 gap-4 py-3 border-b border-slate-200">
                    <div className="text-sm font-bold text-slate-600">Confirmations</div>
                    <div className="col-span-3 text-sm text-slate-900 font-semibold">
                      {block.confirmations.toLocaleString()}
                    </div>
                  </div>
                )}

                {/* Size */}
                <div className="grid grid-cols-4 gap-4 py-3 border-b border-slate-200">
                  <div className="text-sm font-bold text-slate-600">Size</div>
                  <div className="col-span-3 text-sm text-slate-900">
                    {block.size.toLocaleString()} bytes
                  </div>
                </div>

                {/* Version */}
                <div className="grid grid-cols-4 gap-4 py-3">
                  <div className="text-sm font-bold text-slate-600">Version</div>
                  <div className="col-span-3 text-sm text-slate-900">
                    {block.version}
                  </div>
                </div>
              </div>
            </div>

            {/* Transactions List */}
            {transactions.length > 0 && (
              <div className="bg-white border-2 border-[#e5ddd0]">
                <div className="border-b-2 border-[#e5ddd0] p-4 bg-slate-50">
                  <h2 className="font-bold text-slate-900">
                    Transactions ({transactions.length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b-2 border-[#e5ddd0]">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Hash</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Inputs</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Outputs</th>
                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">Output (ZEC)</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-wider">Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {transactions.map((tx, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/tx/${tx.hash}`}
                                className="font-mono text-sm text-[#f4b728] hover:text-[#e09700] font-medium"
                              >
                                {formatHash(tx.hash, 8)}
                              </Link>
                              {tx.isCoinbase && (
                                <span className="px-2 py-0.5 bg-[#f4b728] text-white text-xs font-bold">
                                  Coinbase
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 text-center">
                            {tx.inputCount}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 text-center">
                            {tx.outputCount}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900 text-right font-semibold">
                            {tx.value.toFixed(4)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-2 py-1 text-xs font-bold uppercase ${getTransactionTypeColor(tx.type)}`}>
                              {tx.type}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Technical Details */}
          <div className="lg:col-span-1">
            <div className="bg-white border-2 border-[#e5ddd0] sticky top-4">
              <div className="border-b-2 border-[#e5ddd0] p-4 bg-slate-50">
                <h2 className="font-bold text-slate-900">Technical Details</h2>
              </div>
              <div className="p-6 space-y-4">
                {/* Difficulty */}
                <div>
                  <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Difficulty
                  </div>
                  <div className="text-sm text-slate-900 font-mono break-all">
                    {block.difficulty.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </div>
                </div>

                {/* Size */}
                <div>
                  <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Size
                  </div>
                  <div className="text-sm text-slate-900">
                    {block.size.toLocaleString()} bytes
                  </div>
                </div>

                {/* Version */}
                <div>
                  <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Version
                  </div>
                  <div className="text-sm text-slate-900">
                    {block.version}
                  </div>
                </div>

                {/* Confirmations */}
                {block.confirmations !== undefined && (
                  <div>
                    <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Confirmations
                    </div>
                    <div className="text-sm text-slate-900 font-semibold">
                      {block.confirmations.toLocaleString()}
                    </div>
                  </div>
                )}

                {/* Bits */}
                {block.bits && (
                  <div>
                    <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Bits
                    </div>
                    <div className="text-sm text-slate-900 font-mono break-all">
                      {block.bits}
                    </div>
                  </div>
                )}

                {/* Merkle Root */}
                {block.merkleRoot && (
                  <div>
                    <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Merkle root
                    </div>
                    <div className="text-sm text-slate-900 font-mono break-all">
                      {block.merkleRoot}
                    </div>
                  </div>
                )}

                {/* Chainwork */}
                {block.chainwork && (
                  <div>
                    <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Chainwork
                    </div>
                    <div className="text-sm text-slate-900 font-mono break-all text-xs">
                      {block.chainwork}
                    </div>
                  </div>
                )}

                {/* Nonce */}
                {block.nonce && (
                  <div>
                    <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Nonce
                    </div>
                    <div className="text-sm text-slate-900 font-mono break-all">
                      {block.nonce}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Navigation */}
            {(block.previousBlockHash || block.nextBlockHash) && (
              <div className="mt-6 bg-white border-2 border-[#e5ddd0] p-4">
                <div className="space-y-2">
                  {block.previousBlockHash && (
                    <Link
                      href={`/blocks/${block.height - 1}`}
                      className="block px-4 py-2 bg-slate-100 hover:bg-slate-200 transition-colors text-sm font-medium text-slate-900"
                    >
                      ← Previous Block
                    </Link>
                  )}
                  {block.nextBlockHash && (
                    <Link
                      href={`/blocks/${block.height + 1}`}
                      className="block px-4 py-2 bg-slate-100 hover:bg-slate-200 transition-colors text-sm font-medium text-slate-900"
                    >
                      Next Block →
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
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
