'use client';

import Link from 'next/link';
import SearchBar from './SearchBar';

interface HeaderProps {
  showSearch?: boolean;
}

export default function Header({ showSearch = true }: HeaderProps) {
  return (
    <header className="bg-[#3d1f47] text-white py-4 border-b-2 border-[#f4b728]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="inline-flex items-center space-x-3 hover:opacity-80 transition-opacity flex-shrink-0">
            <div className="flex items-center justify-center w-10 h-10 bg-[#f4b728]">
              <span className="text-white text-xl font-bold">Ƶ</span>
            </div>
            <span className="text-2xl font-display font-bold tracking-tight">Ƶscan</span>
          </Link>

          {/* Search Bar */}
          {showSearch && (
            <div className="flex-1 max-w-2xl mx-4">
              <SearchBar variant="header" placeholder="Search blocks, transactions, or addresses..." />
            </div>
          )}

          {/* Navigation Links */}
          <div className="flex items-center space-x-6 flex-shrink-0">
            <Link href="/blocks" className="text-sm font-medium hover:text-[#f4b728] transition-colors">
              Blocks
            </Link>
            <Link href="/transactions" className="text-sm font-medium hover:text-[#f4b728] transition-colors">
              Transactions
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
