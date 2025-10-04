import { NextRequest, NextResponse } from 'next/server';
import { getBlockCount, getBlockHash, getBlock } from '@/lib/zcash-rpc';
import { transformBlock } from '@/lib/transforms';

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

    // Get current block height to calculate confirmations
    const currentHeight = await getBlockCount();
    
    // Check if block height exists
    if (blockHeight > currentHeight) {
      return NextResponse.json(
        { error: 'Block not found' },
        { status: 404 }
      );
    }

    // Get block hash
    const hash = await getBlockHash(blockHeight);
    
    // Get full block data with transactions
    const rpcBlock = await getBlock(hash, 2);
    
    // Transform block data
    const block = transformBlock(rpcBlock);
    
    // Add additional fields
    const confirmations = currentHeight - blockHeight + 1;
    
    // Get previous and next block hashes
    let previousBlockHash = undefined;
    let nextBlockHash = undefined;
    
    if (blockHeight > 0) {
      try {
        previousBlockHash = await getBlockHash(blockHeight - 1);
      } catch (e) {
        // Ignore if previous block doesn't exist
      }
    }
    
    if (blockHeight < currentHeight) {
      try {
        nextBlockHash = await getBlockHash(blockHeight + 1);
      } catch (e) {
        // Ignore if next block doesn't exist
      }
    }
    
    return NextResponse.json({
      ...block,
      confirmations,
      bits: rpcBlock.bits || undefined,
      merkleRoot: rpcBlock.merkleroot || undefined,
      chainwork: rpcBlock.chainwork || undefined,
      nonce: rpcBlock.nonce || undefined,
      previousBlockHash,
      nextBlockHash,
    });
  } catch (error: any) {
    console.error('Error fetching block details:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch block details' },
      { status: 500 }
    );
  }
}
