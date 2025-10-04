'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface SearchBarProps {
  variant?: 'hero' | 'header';
  placeholder?: string;
}

export default function SearchBar({ 
  variant = 'hero',
  placeholder = 'Search by block height, hash, transaction, or address...'
}: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    
    const query = searchQuery.trim();
    if (!query) return;

    // Determine what type of search this is
    const searchType = detectSearchType(query);
    
    switch (searchType) {
      case 'block':
        router.push(`/blocks/${query}`);
        break;
      case 'transaction':
        router.push(`/tx/${query}`);
        break;
      case 'address':
        router.push(`/address/${query}`);
        break;
      default:
        // If we can't determine, try block first (most common)
        router.push(`/blocks/${query}`);
    }

    // Clear search after navigation
    setSearchQuery('');
  };

  const detectSearchType = (query: string): 'block' | 'transaction' | 'address' | 'unknown' => {
    // Remove whitespace
    const clean = query.trim();

    // Check if it's a number (block height)
    if (/^\d+$/.test(clean)) {
      return 'block';
    }

    // Check if it's a Zcash address
    // Transparent: starts with 't1' or 't3'
    // Shielded: starts with 'zs1' or 'ztestsapling'
    // Unified: starts with 'u1' or 'utest'
    if (
      /^t[13][a-zA-Z0-9]{33}$/.test(clean) || // Transparent address
      /^zs1[a-z0-9]{75}$/.test(clean) ||      // Shielded Sapling address
      /^u1[a-z0-9]+$/.test(clean) ||          // Unified address
      /^ztestsapling[a-z0-9]+$/.test(clean) ||
      /^utest[a-z0-9]+$/.test(clean)
    ) {
      return 'address';
    }

    // Check if it's a transaction hash (64 hex characters)
    if (/^[a-fA-F0-9]{64}$/.test(clean)) {
      return 'transaction';
    }

    // Check if it's a block hash (64 hex characters, same as tx)
    // Note: This is ambiguous with transaction hashes
    // We'll default to transaction for hash searches
    if (/^[a-fA-F0-9]{64}$/.test(clean)) {
      return 'transaction';
    }

    return 'unknown';
  };

  if (variant === 'hero') {
    return (
      <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
        <div className="flex items-center bg-white">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={placeholder}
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
    );
  }

  // Header variant (compact)
  return (
    <form onSubmit={handleSearch} className="relative">
      <div className="flex items-center bg-white border-2 border-[#e5ddd0]">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none min-w-[300px]"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-[#f4b728] text-white text-sm font-semibold hover:bg-[#e09700] transition-colors"
        >
          Search
        </button>
      </div>
    </form>
  );
}
