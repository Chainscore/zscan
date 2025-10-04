'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';

interface TransactionDetails {
  hash: string;
  blockHeight: number;
  timestamp: number;
  confirmations: number;
  inputCount: number;
  outputCount: number;
  shieldedInputCount: number;
  shieldedOutputCount: number;
  value: number;
  fee: number;
  type: 'transparent' | 'shielded' | 'mixed';
  isCoinbase: boolean;
  size: number;
  version: number;
  locktime: number;
  overwintered: boolean;
  shieldedValue: number;
  joinSplits: number;
  orchardActions: number;
  inputs: Array<{
    address: string;
    value: number;
    prevTxHash?: string;
    prevOutIndex?: number;
  }>;
  outputs: Array<{
    address: string;
    value: number;
    n: number;
  }>;
}

export default function TransactionPage() {
  const params = useParams();
  const router = useRouter();
  const txHash = params.hash as string;
  
  const [tx, setTx] = useState<TransactionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTransactionDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/transactions/${txHash}`);
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          if (response.status === 503) {
            throw new Error(errorData.error || 'Transaction indexing not available on this node');
          }
          throw new Error(errorData.error || 'Transaction not found');
        }
        const data = await response.json();
        setTx(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load transaction details');
      } finally {
        setLoading(false);
      }
    };

    if (txHash) {
      fetchTransactionDetails();
    }
  }, [txHash]);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f5f0]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#f4b728] animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600 font-medium">Loading transaction details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !tx) {
    return (
      <div className="min-h-screen bg-[#f8f5f0]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white border-2 border-yellow-200 p-8 text-center">
            <div className="text-yellow-600 text-6xl mb-4">⚠</div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {error?.includes('indexing') || error?.includes('RPC') ? 'Transaction Query Unavailable' : 'Transaction Not Found'}
            </h2>
            <p className="text-slate-600 mb-2 max-w-2xl mx-auto">{error}</p>
            {(error?.includes('indexing') || error?.includes('RPC')) && (
              <p className="text-sm text-slate-500 mb-6 max-w-2xl mx-auto">
                The current RPC node doesn't have full transaction indexing enabled. 
                Recent transactions from the latest blocks are available, but historical transaction 
                lookups may not be supported.
              </p>
            )}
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-3">
            Transaction Details
          </h1>
          <div className="flex items-center gap-2 text-sm text-slate-600 mb-4">
            <Link href="/" className="hover:text-[#f4b728]">Home</Link>
            <span>/</span>
            <Link href="/transactions" className="hover:text-[#f4b728]">Transactions</Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">Details</span>
          </div>
          <div className="bg-slate-50 border-2 border-slate-200 p-4">
            <div className="text-xs font-bold text-slate-500 uppercase mb-2">Transaction ID</div>
            <div className="font-mono text-sm text-slate-900 break-all">{tx.hash}</div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-white border-2 border-[#e5ddd0] p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase mb-2">Status</div>
              <div className="flex items-center gap-2">
                {tx.confirmations >= 1 ? (
                  <>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-semibold text-green-700">Confirmed</span>
                  </>
                ) : (
                  <>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                    <span className="font-semibold text-yellow-700">Pending</span>
                  </>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {tx.confirmations.toLocaleString()} {tx.confirmations === 1 ? 'confirmation' : 'confirmations'}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-500 uppercase mb-2">Time</div>
              <div className="font-semibold text-slate-900">{formatTimeAgo(tx.timestamp)}</div>
              <div className="text-xs text-slate-500 mt-1">{formatDate(tx.timestamp)}</div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-500 uppercase mb-2">Block</div>
              <Link 
                href={`/blocks/${tx.blockHeight}`}
                className="font-semibold text-[#f4b728] hover:text-[#e09700]"
              >
                #{tx.blockHeight.toLocaleString()}
              </Link>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-500 uppercase mb-2">Fee</div>
              <div className="font-semibold text-slate-900">{tx.fee.toFixed(8)} ZEC</div>
              {tx.fee > 0 && (
                <div className="text-xs text-slate-500 mt-1">≈ ${(tx.fee * 50).toFixed(4)} USD</div>
              )}
            </div>
          </div>
        </div>

        {/* Transaction Flow - The Main Focus */}
        <div className="bg-white border-2 border-[#e5ddd0] mb-6">
          <div className="border-b-2 border-[#e5ddd0] p-4 bg-slate-50">
            <h2 className="font-bold text-slate-900 text-lg">Transfers</h2>
          </div>
          
          <div className="p-6">
            <div className="flex flex-col lg:flex-row gap-6 items-stretch">
              {/* FROM */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <div className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold uppercase">From</div>
                  {tx.isCoinbase && (
                    <div className="px-3 py-1 bg-[#f4b728] text-white text-xs font-bold uppercase">Mining Reward</div>
                  )}
                </div>
                
                {tx.isCoinbase ? (
                  <div className="bg-gradient-to-br from-[#f4b728]/10 to-[#f4b728]/5 border-2 border-[#f4b728]/30 p-6 text-center">
                    <div className="text-4xl mb-2">⛏️</div>
                    <div className="font-bold text-slate-700">Newly Minted Coins</div>
                    <div className="text-sm text-slate-600 mt-1">Block mining reward</div>
                  </div>
                ) : tx.inputs.length === 0 ? (
                  <div className="bg-purple-50 border-2 border-purple-200 p-6 text-center">
                    <div className="text-4xl mb-2">🔒</div>
                    <div className="font-bold text-purple-700">Shielded Pool</div>
                    <div className="text-sm text-purple-600 mt-1">Private transaction - sender hidden</div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tx.inputs.map((input, idx) => (
                      <div key={idx} className="bg-slate-50 border-2 border-slate-200 p-4 hover:border-[#f4b728] transition-colors">
                        <Link 
                          href={`/address/${input.address}`}
                          className="font-mono text-xs text-[#f4b728] hover:text-[#e09700] break-all mb-3 block transition-colors"
                        >
                          {input.address}
                        </Link>
                        <div className="text-2xl font-bold text-slate-900">
                          {input.value.toFixed(4)} <span className="text-lg text-slate-600">ZEC</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tx.inputs.length > 0 && (
                  <div className="mt-3 p-3 bg-slate-50 border-2 border-slate-200">
                    <div className="text-xs text-slate-500 mb-1">Total Input</div>
                    <div className="text-xl font-bold text-slate-900">
                      {tx.inputs.reduce((sum, i) => sum + i.value, 0).toFixed(4)} ZEC
                    </div>
                  </div>
                )}
              </div>

              {/* ARROW */}
              <div className="flex items-center justify-center lg:py-0 py-4">
                <div className="lg:rotate-0 rotate-90">
                  <svg className="w-12 h-12 text-[#f4b728]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/>
                  </svg>
                </div>
              </div>

              {/* TO */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <div className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold uppercase">To</div>
                  {tx.type === 'shielded' && (
                    <div className="px-3 py-1 bg-purple-600 text-white text-xs font-bold uppercase">Private</div>
                  )}
                </div>

                {tx.outputs.length === 0 ? (
                  <div className="bg-purple-50 border-2 border-purple-200 p-6 text-center">
                    <div className="text-4xl mb-2">🔒</div>
                    <div className="font-bold text-purple-700">Shielded Pool</div>
                    <div className="text-sm text-purple-600 mt-1">Private transaction - recipient hidden</div>
                    {tx.shieldedValue > 0 && (
                      <div className="text-lg font-bold text-purple-700 mt-3">
                        {tx.shieldedValue.toFixed(4)} ZEC
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tx.outputs.map((output, idx) => (
                      <div key={idx} className="bg-slate-50 border-2 border-slate-200 p-4 hover:border-[#f4b728] transition-colors">
                        <Link 
                          href={`/address/${output.address}`}
                          className="font-mono text-xs text-[#f4b728] hover:text-[#e09700] break-all mb-3 block transition-colors"
                        >
                          {output.address}
                        </Link>
                        <div className="text-2xl font-bold text-slate-900">
                          {output.value.toFixed(4)} <span className="text-lg text-slate-600">ZEC</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tx.outputs.length > 0 && (
                  <div className="mt-3 p-3 bg-slate-50 border-2 border-slate-200">
                    <div className="text-xs text-slate-500 mb-1">Total Output</div>
                    <div className="text-xl font-bold text-slate-900">
                      {tx.outputs.reduce((sum, o) => sum + o.value, 0).toFixed(4)} ZEC
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Additional Details - Collapsed by default concept */}
        <div className="bg-white border-2 border-[#e5ddd0]">
          <div className="border-b-2 border-[#e5ddd0] p-4 bg-slate-50">
            <h2 className="font-bold text-slate-900">Technical Details</h2>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50">
                <div className="text-xs font-bold text-slate-500 uppercase mb-1">Transaction Type</div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-1 text-xs font-bold uppercase ${getTypeColor(tx.type)}`}>
                    {tx.type}
                  </span>
                </div>
                <div className="text-xs text-slate-600 mt-2">
                  {tx.type === 'transparent' && 'Public transaction - all details visible'}
                  {tx.type === 'shielded' && 'Private transaction - details hidden'}
                  {tx.type === 'mixed' && 'Partially private - some details hidden'}
                </div>
              </div>

              <div className="p-4 bg-slate-50">
                <div className="text-xs font-bold text-slate-500 uppercase mb-1">Size</div>
                <div className="text-lg font-bold text-slate-900">{tx.size.toLocaleString()} bytes</div>
              </div>

              <div className="p-4 bg-slate-50">
                <div className="text-xs font-bold text-slate-500 uppercase mb-1">Version</div>
                <div className="text-lg font-bold text-slate-900">{tx.version}</div>
              </div>

              {tx.shieldedInputCount > 0 && (
                <div className="p-4 bg-purple-50">
                  <div className="text-xs font-bold text-purple-600 uppercase mb-1">Shielded Inputs</div>
                  <div className="text-lg font-bold text-purple-900">{tx.shieldedInputCount}</div>
                </div>
              )}

              {tx.shieldedOutputCount > 0 && (
                <div className="p-4 bg-purple-50">
                  <div className="text-xs font-bold text-purple-600 uppercase mb-1">Shielded Outputs</div>
                  <div className="text-lg font-bold text-purple-900">{tx.shieldedOutputCount}</div>
                </div>
              )}

              {tx.locktime > 0 && (
                <div className="p-4 bg-slate-50">
                  <div className="text-xs font-bold text-slate-500 uppercase mb-1">Locktime</div>
                  <div className="text-lg font-bold text-slate-900">{tx.locktime.toLocaleString()}</div>
                  <div className="text-xs text-slate-600 mt-1">Transaction is time-locked</div>
                </div>
              )}
            </div>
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
