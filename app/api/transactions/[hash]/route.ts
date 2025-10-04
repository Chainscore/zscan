import { NextRequest, NextResponse } from 'next/server';
import { getRawTransaction, getBlockCount, getBlockHash, getBlock } from '@/lib/zcash-rpc';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ hash: string }> }
) {
  try {
    const { hash } = await params;
    
    if (!hash || hash.length !== 64) {
      return NextResponse.json(
        { error: 'Invalid transaction hash' },
        { status: 400 }
      );
    }

    // Get raw transaction with verbose output
    // Note: verbose = 1 returns JSON, verbose = 0 returns hex
    // Note: This requires the Zcash node to have txindex=1 enabled
    let rpcTx;
    try {
      rpcTx = await getRawTransaction(hash, 1);
    } catch (txError: any) {
      // If transaction not found or node doesn't have txindex enabled
      console.error('Transaction fetch error:', txError.message);
      
      // Check if it's a specific error about txindex
      if (txError.message?.includes('No such mempool') || 
          txError.message?.includes('txindex') ||
          txError.message?.includes('reindex')) {
        return NextResponse.json(
          { 
            error: 'Transaction lookup requires full node indexing. This RPC endpoint may not support historical transaction queries.',
            details: 'The transaction may exist but cannot be retrieved with the current RPC configuration.'
          },
          { status: 503 } // Service Unavailable
        );
      }
      
      return NextResponse.json(
        { error: 'Transaction not found in blockchain or mempool' },
        { status: 404 }
      );
    }
    
    if (!rpcTx) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Get current block height for confirmations
    const currentHeight = await getBlockCount();
    const confirmations = rpcTx.confirmations || 0;

    // Parse inputs
    // Note: vin contains references to previous outputs, not the actual address/value
    // We need to look up the previous transaction to get the address
    const inputs = [];
    if (rpcTx.vin && Array.isArray(rpcTx.vin)) {
      for (const input of rpcTx.vin) {
        if (input.coinbase) {
          // Coinbase transaction has no inputs
          continue;
        }
        
        // Try to fetch the previous transaction to get the address and value
        let address = 'Unknown';
        let value = 0;
        
        if (input.txid && input.vout !== undefined) {
          try {
            // Fetch previous transaction (cached for 5 minutes)
            const prevTx = await getRawTransaction(input.txid, 1);
            if (prevTx && prevTx.vout && prevTx.vout[input.vout]) {
              const prevOutput = prevTx.vout[input.vout];
              value = prevOutput.value || 0;
              address = prevOutput.scriptPubKey?.addresses?.[0] || 
                       prevOutput.scriptPubKey?.address || 
                       'Unknown';
            }
          } catch (error: any) {
            // If we can't fetch the previous tx (might not have txindex), keep as Unknown
            console.warn(`Could not fetch previous tx ${input.txid}:`, error.message);
          }
        }
        
        inputs.push({
          address,
          value,
          prevTxHash: input.txid,
          prevOutIndex: input.vout,
        });
      }
    }

    // Parse outputs
    const outputs = [];
    let totalOutput = 0;
    if (rpcTx.vout && Array.isArray(rpcTx.vout)) {
      for (const output of rpcTx.vout) {
        const value = output.value || 0;
        totalOutput += value;
        
        outputs.push({
          address: output.scriptPubKey?.addresses?.[0] || output.scriptPubKey?.address || 'Unknown',
          value: value,
          n: output.n || 0,
        });
      }
    }

    // Calculate shielded counts
    const shieldedInputCount = (rpcTx.vShieldedSpend?.length || 0) + 
                               (rpcTx.vJoinSplit?.length || 0);
    const shieldedOutputCount = (rpcTx.vShieldedOutput?.length || 0) + 
                                (rpcTx.vJoinSplit?.length || 0);

    // Determine transaction type
    let type: 'transparent' | 'shielded' | 'mixed' = 'transparent';
    const hasPublic = inputs.length > 0 || outputs.length > 0;
    const hasShielded = shieldedInputCount > 0 || shieldedOutputCount > 0;
    
    if (hasPublic && hasShielded) {
      type = 'mixed';
    } else if (hasShielded) {
      type = 'shielded';
    }

    // Check if coinbase
    const isCoinbase = rpcTx.vin?.[0]?.coinbase !== undefined;

    // Calculate shielded value transfer
    const shieldedValue = (rpcTx.valueBalance || 0) + 
                          (rpcTx.valueBalanceSapling || 0) + 
                          (rpcTx.valueBalanceOrchard || 0);

    // Transaction details
    const transaction = {
      hash: rpcTx.txid,
      blockHeight: rpcTx.height || 0,
      timestamp: rpcTx.time ? rpcTx.time * 1000 : Date.now(),
      confirmations,
      inputCount: inputs.length,
      outputCount: outputs.length,
      shieldedInputCount,
      shieldedOutputCount,
      value: totalOutput,
      fee: rpcTx.fee || 0,
      type,
      isCoinbase,
      size: rpcTx.size || 0,
      version: rpcTx.version || 0,
      locktime: rpcTx.locktime || 0,
      overwintered: rpcTx.overwintered || false,
      shieldedValue: Math.abs(shieldedValue),
      joinSplits: rpcTx.vJoinSplit?.length || 0,
      orchardActions: rpcTx.orchard?.actions?.length || 0,
      inputs,
      outputs,
    };

    return NextResponse.json(transaction);
  } catch (error: any) {
    console.error('Error fetching transaction details:', error);
    
    // Check if it's a "not found" error
    if (error.message?.includes('No such mempool or blockchain transaction')) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: error.message || 'Failed to fetch transaction details' },
      { status: 500 }
    );
  }
}
