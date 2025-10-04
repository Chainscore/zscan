import { NextRequest, NextResponse } from 'next/server';
import { getBlockCount, getBlockHash, getBlock } from '@/lib/zcash-rpc';
import { transformTransaction } from '@/lib/transforms';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const count = Math.min(parseInt(searchParams.get('count') || '10'), 10); // Max 10 txs
    
    // Get current block height (cached for 30s)
    const currentHeight = await getBlockCount();
    
    // Fetch only 2 most recent blocks to get transactions
    const transactions = [];
    
    for (let i = 0; i < 2; i++) { // Only 2 blocks instead of 3
      if (transactions.length >= count) break;
      
      const height = currentHeight - i;
      if (height < 0) break;
      
      try {
        const hash = await getBlockHash(height); // Cached 5min
        const rpcBlock = await getBlock(hash, 2); // verbosity 2 = with tx details, cached 5min
        
        // Extract transactions from block
        const blockTxs = rpcBlock.tx || [];
        
        for (const tx of blockTxs) {
          if (transactions.length >= count) break;
          
          transactions.push(
            transformTransaction(tx, rpcBlock.height, rpcBlock.time)
          );
        }
      } catch (error) {
        console.error(`Error fetching transactions from block ${height}:`, error);
        // Continue with other blocks
      }
    }
    
    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}
