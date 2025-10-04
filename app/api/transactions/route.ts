import { NextRequest, NextResponse } from 'next/server';
import { getBlockCount, getBlockHash, getBlock } from '@/lib/zcash-rpc';
import { transformTransaction } from '@/lib/transforms';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const count = parseInt(searchParams.get('count') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    // Limit to prevent abuse
    const maxCount = offset > 0 ? 100 : 10; // Allow more for pagination
    const limitedCount = Math.min(count, maxCount);
    
    // Get current block height (cached for 30s)
    const currentHeight = await getBlockCount();
    
    // Calculate how many blocks back to start (assuming ~2 tx per block)
    const blocksToSkip = Math.floor(offset / 2);
    const startHeight = currentHeight - blocksToSkip;
    
    // Fetch transactions from blocks
    const transactions = [];
    let txsSkipped = 0;
    
    for (let i = 0; i < 50 && transactions.length < limitedCount; i++) {
      const height = startHeight - i;
      if (height < 0) break;
      
      try {
        const hash = await getBlockHash(height); // Cached 5min
        const rpcBlock = await getBlock(hash, 2); // verbosity 2 = with tx details, cached 5min
        
        // Extract transactions from block
        const blockTxs = rpcBlock.tx || [];
        
        for (const tx of blockTxs) {
          // Skip transactions until we reach the offset
          if (txsSkipped < offset) {
            txsSkipped++;
            continue;
          }
          
          if (transactions.length >= limitedCount) break;
          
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
