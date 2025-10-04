'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';

const formatAmount = (amount: number, decimals: number = 4) => {
return amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
});
};

const formatHash = (hash: string) => {
return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
};

const getTypeColor = (type: string) => {
if (type === 'transparent') {
    return { label: 'Transparent', color: 'bg-blue-100 text-blue-800', border: 'border-blue-200' };
} else if (type === 'shielded') {
    return { label: 'Shielded', color: 'bg-purple-100 text-purple-800', border: 'border-purple-200' };
}
return { label: 'Unified', color: 'bg-green-100 text-green-800', border: 'border-green-200' };
};

interface AddressInfo {
  address: string;
  type: 'transparent' | 'shielded' | 'unified';
  balance: number;
  totalReceived: number;
  totalSpent: number;
  txCount: number;
  transactions: Array<{
    hash: string;
    timestamp: number;
    blockHeight: number;
    type: 'received' | 'sent';
    amount: number;
    balance: number;
  }>;
  hasIndexing: boolean;
}

export default function AddressPage() {
  const params = useParams();
  const address = params.key as string;
  
  const [addressInfo, setAddressInfo] = useState<AddressInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchAddressInfo = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/address/${address}`);
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || 'Failed to load address information');
        }
        const data = await response.json();
        setAddressInfo(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load address information');
      } finally {
        setLoading(false);
      }
    };

    if (address) {
      fetchAddressInfo();
    }
  }, [address]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const formatHash = (hash: string) => {
    return `${hash.slice(0, 16)}...${hash.slice(-14)}`;
  };

  const getAddressTypeLabel = (type: string) => {
    switch (type) {
      case 'transparent':
        return { label: 'Transparent Address', color: 'bg-blue-100 text-blue-800' };
      case 'shielded':
        return { label: 'Shielded Address', color: 'bg-purple-100 text-purple-800' };
      case 'unified':
        return { label: 'Unified Address', color: 'bg-green-100 text-green-800' };
      default:
        return { label: 'Address', color: 'bg-slate-100 text-slate-800' };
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
              <p className="text-slate-600 font-medium">Loading address details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !addressInfo) {
    return (
      <div className="min-h-screen bg-[#f8f5f0]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white border-2 border-yellow-200 p-8 text-center">
            <div className="text-yellow-600 text-6xl mb-4">⚠</div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Address Information Unavailable</h2>
            <p className="text-slate-600 mb-6">{error}</p>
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

  const typeInfo = getTypeColor(addressInfo.type);

  // Calculate net change
  const netChange = addressInfo.totalReceived - addressInfo.totalSpent;

  return (
    <div className="min-h-screen bg-[#f8f5f0]">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Address Details</h1>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Link href="/" className="hover:text-[#f4b728]">Home</Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">Address</span>
          </div>
        </div>

        {/* Address Bar */}
        <div className="bg-white border-2 border-[#e5ddd0] p-5 mb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2 py-1 text-xs font-bold uppercase ${typeInfo.color}`}>
                  {typeInfo.label}
                </span>
              </div>
              <div className="font-mono text-sm text-slate-700 break-all">
                {addressInfo.address}
              </div>
            </div>
            <button
              onClick={copyToClipboard}
              className="px-5 py-2 bg-[#f4b728] text-white text-sm font-bold hover:bg-[#e09700] transition-colors whitespace-nowrap flex-shrink-0"
            >
              {copied ? 'COPIED!' : 'COPY'}
            </button>
          </div>
        </div>

        {/* Hero Balance */}
        <div className="bg-white border-2 border-[#e5ddd0] p-8 mb-6 text-center">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            Current Balance
          </div>
          <div className="text-5xl font-bold text-slate-900 mb-2">
            {formatAmount(addressInfo.balance, 4)}
          </div>
          <div className="text-xl text-slate-600">ZEC</div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border-2 border-[#e5ddd0] p-5">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Total Received
            </div>
            <div className="text-xl font-bold text-slate-900">
              {formatAmount(addressInfo.totalReceived, 2)}
            </div>
            <div className="text-sm text-slate-600 mt-1">ZEC</div>
          </div>

          <div className="bg-white border-2 border-[#e5ddd0] p-5">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Total Spent
            </div>
            <div className="text-xl font-bold text-slate-900">
              {formatAmount(addressInfo.totalSpent, 2)}
            </div>
            <div className="text-sm text-slate-600 mt-1">ZEC</div>
          </div>

          <div className="bg-white border-2 border-[#e5ddd0] p-5">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Total Transactions
            </div>
            <div className="text-xl font-bold text-slate-900">
              {addressInfo.txCount.toLocaleString()}
            </div>
            <div className="text-sm text-slate-600 mt-1">
              
            </div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white border-2 border-[#e5ddd0]">
          <div className="px-6 py-4 border-b-2 border-[#e5ddd0] bg-[#faf8f5]">
            <h2 className="text-lg font-display font-bold text-slate-900">
              Transaction History
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {addressInfo.transactions.length > 0 
                ? `Latest ${addressInfo.transactions.length} of ${addressInfo.txCount.toLocaleString()} total`
                : 'No transactions found'
              }
            </p>
          </div>

          {addressInfo.transactions.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-slate-400 text-4xl mb-4">—</div>
              <div className="text-lg font-bold text-slate-700 mb-2">No Transactions Found</div>
              <div className="text-sm text-slate-600">
                This address has no transaction history yet.
              </div>
            </div>
          ) : (
            <div className="divide-y-2 divide-[#e5ddd0]">
              {addressInfo.transactions.map((tx, index) => (
                <div 
                  key={`${tx.hash}-${index}`} 
                  className={`p-5 hover:bg-[#faf8f5] transition-colors ${
                    tx.type === 'received' ? 'bg-green-50/30' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-6">
                    {/* Left: Transaction Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 text-xs font-bold uppercase ${
                          tx.type === 'received' 
                            ? 'bg-green-600 text-white' 
                            : 'bg-slate-600 text-white'
                        }`}>
                          {tx.type}
                        </span>
                        <Link
                          href={`/blocks/${tx.blockHeight}`}
                          className="text-xs font-semibold text-[#f4b728] hover:text-[#e09700] transition-colors"
                        >
                          Block #{tx.blockHeight.toLocaleString()}
                        </Link>
                        <span className="text-xs text-slate-500">•</span>
                        <span className="text-xs text-slate-500">{formatTimeAgo(tx.timestamp)}</span>
                      </div>
                      
                      <Link
                        href={`/tx/${tx.hash}`}
                        className="text-sm font-mono text-slate-700 hover:text-[#f4b728] transition-colors block"
                      >
                        {formatHash(tx.hash)}
                      </Link>
                    </div>

                    {/* Right: Amount */}
                    <div className="text-right flex-shrink-0">
                      <div className={`text-2xl font-bold ${
                        tx.type === 'received' ? 'text-green-700' : 'text-slate-700'
                      }`}>
                        {tx.type === 'received' ? '+' : '-'}{formatAmount(tx.amount, 4)}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">ZEC</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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