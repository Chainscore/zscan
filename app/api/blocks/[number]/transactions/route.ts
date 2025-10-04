import { NextRequest, NextResponse } from 'next/server';
import { getBlockHash, getBlock } from '@/lib/zcash-rpc';
import { transformTransaction } from '@/lib/transforms';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ number: string }> }
) {
  try {
    const { number } = await params;
    const blockHeight = parseInt(number);
    
    if (isNaN(blockHeight) || blockHeight < 0) {
      return NextResponse.json(
        { error: 'Invalid block height' },
        { status: 400 }
      );
    }

    // Get block hash
    const hash = await getBlockHash(blockHeight);
    
    // Get full block data with transactions (verbosity 2)
    const rpcBlock = await getBlock(hash, 2);
    
    // Transform transactions
    const transactions = (rpcBlock.tx || []).map((tx: any) =>
      transformTransaction(tx, rpcBlock.height, rpcBlock.time)
    );
    
    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('Error fetching block transactions:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}
