import { NextRequest, NextResponse } from 'next/server';
import { getBlockCount, getBlockHash, getBlock } from '@/lib/zcash-rpc';
import { transformBlock } from '@/lib/transforms';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const count = parseInt(searchParams.get('count') || '5');
    const from = searchParams.get('from'); // Starting block height
    
    // Limit to prevent abuse
    const maxCount = from ? 100 : 5; // Allow more for pagination, but less for home page
    const limitedCount = Math.min(count, maxCount);
    
    // Get current block height (cached for 30s)
    const currentHeight = await getBlockCount();
    
    // Determine starting height
    const startHeight = from ? parseInt(from) : currentHeight;
    
    // Fetch blocks
    const blocks = [];
    
    for (let i = 0; i < limitedCount; i++) {
      const height = startHeight - i;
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
