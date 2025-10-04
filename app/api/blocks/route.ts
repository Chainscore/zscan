import { NextRequest, NextResponse } from 'next/server';
import { getBlockCount, getBlockHash, getBlock } from '@/lib/zcash-rpc';
import { transformBlock } from '@/lib/transforms';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const count = Math.min(parseInt(searchParams.get('count') || '5'), 5); // Max 5 blocks
    
    // Get current block height (cached for 30s)
    const currentHeight = await getBlockCount();
    
    // Fetch blocks - limit to 5 to reduce API calls
    const blocks = [];
    
    for (let i = 0; i < count; i++) {
      const height = currentHeight - i;
      if (height < 0) break;
      
      try {
        const hash = await getBlockHash(height); // Cached 5min
        const rpcBlock = await getBlock(hash, 1); // verbosity 1 = no tx details, cached 5min
        blocks.push(transformBlock(rpcBlock));
      } catch (error) {
        console.error(`Error fetching block ${height}:`, error);
        // Continue with other blocks
      }
    }
    
    return NextResponse.json(blocks);
  } catch (error: any) {
    console.error('Error fetching blocks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blocks' },
      { status: 500 }
    );
  }
}
