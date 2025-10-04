import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const { key } = await params;
    const address = key;
    
    if (!address || address.length < 10) {
      return NextResponse.json(
        { error: 'Invalid address' },
        { status: 400 }
      );
    }

    // Determine address type
    let addressType: 'transparent' | 'shielded' | 'unified' = 'transparent';
    if (address.startsWith('zs') || address.startsWith('ztestsapling')) {
      addressType = 'shielded';
    } else if (address.startsWith('u') || address.startsWith('utest')) {
      addressType = 'unified';
    } else if (address.startsWith('t')) {
      addressType = 'transparent';
    }

    // For shielded addresses, we can't get full transaction history due to privacy
    if (addressType === 'shielded') {
      return NextResponse.json({
        address,
        type: addressType,
        balance: 0,
        totalReceived: 0,
        totalSpent: 0,
        txCount: 0,
        transactions: [],
        hasIndexing: false,
        message: 'Shielded addresses have encrypted balances and transaction history for privacy.',
      });
    }

    // Use Blockchair API for transparent addresses
    try {
      const blockchairResponse = await axios.get(
        `https://api.blockchair.com/zcash/dashboards/address/${address}`,
        {
          timeout: 10000,
          params: {
            transaction_details: true,
            limit: 50, // Get up to 50 transactions
          }
        }
      );

      const data = blockchairResponse.data?.data?.[address];
      
      if (!data) {
        throw new Error('Address not found in Blockchair');
      }

      const addressData = data.address;
      const txs = data.transactions || [];

      // Transform transactions
      const transactions = txs.map((tx: any) => {
        // Determine if this was received or sent
        let type: 'received' | 'sent' = 'received';
        let amount = 0;

        // Calculate amount for this address
        // In Blockchair, balance_change shows the net change for this address (in satoshis)
        const balanceChange = tx.balance_change || 0;
        
        if (balanceChange > 0) {
          type = 'received';
          amount = balanceChange / 100000000; // Convert satoshis to ZEC
        } else if (balanceChange < 0) {
          type = 'sent';
          amount = Math.abs(balanceChange) / 100000000; // Convert satoshis to ZEC
        }

        return {
          hash: tx.hash,
          timestamp: new Date(tx.time).getTime(),
          blockHeight: tx.block_id,
          type,
          amount,
          balance: 0, // We don't track running balance
        };
      });

      // Sort by timestamp (newest first)
      transactions.sort((a: any, b: any) => b.timestamp - a.timestamp);

      return NextResponse.json({
        address,
        type: addressType,
        balance: addressData.balance / 100000000, // Convert satoshis to ZEC
        totalReceived: addressData.received / 100000000,
        totalSpent: addressData.spent / 100000000,
        txCount: addressData.transaction_count || 0,
        transactions,
        hasIndexing: true, // Blockchair has full indexing
      });
    } catch (blockchairError: any) {
      console.error('Blockchair API error:', blockchairError.message);
      
      // Fallback: Return limited data with message
      return NextResponse.json({
        address,
        type: addressType,
        balance: 0,
        totalReceived: 0,
        totalSpent: 0,
        txCount: 0,
        transactions: [],
        hasIndexing: false,
        error: 'Unable to fetch address data from Blockchair. The address may not exist or have no transactions.',
      });
    }
  } catch (error: any) {
    console.error('Error fetching address info:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch address information' },
      { status: 500 }
    );
  }
}
