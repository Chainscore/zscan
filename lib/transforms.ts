// Type definitions
export interface Block {
  height: number;
  hash: string;
  timestamp: number;
  transactions: number;
  size: number;
  difficulty: number;
  version: number;
}

export interface Transaction {
  hash: string;
  blockHeight: number;
  timestamp: number;
  inputCount: number;
  outputCount: number;
  value: number;
  fee: number;
  type: 'transparent' | 'shielded' | 'mixed';
  isCoinbase: boolean;
  size: number;
}

// Transform RPC block to our format
export function transformBlock(rpcBlock: any): Block {
  return {
    height: rpcBlock.height,
    hash: rpcBlock.hash,
    timestamp: rpcBlock.time * 1000, // Convert to milliseconds
    transactions: rpcBlock.tx?.length || 0,
    size: rpcBlock.size || 0,
    difficulty: rpcBlock.difficulty || 0,
    version: rpcBlock.version || 4,
  };
}

// Transform RPC transaction to our format
export function transformTransaction(rpcTx: any, blockHeight: number, blockTime: number): Transaction {
  // Detect coinbase
  const isCoinbase = rpcTx.vin && rpcTx.vin[0]?.coinbase !== undefined;
  
  // Count shielded components
  const shieldedSpendCount = rpcTx.vShieldedSpend?.length || 0;
  const shieldedOutputCount = rpcTx.vShieldedOutput?.length || 0;
  const joinSplitCount = rpcTx.vJoinSplit?.length || 0;
  
  // Determine type
  const hasShieldedInputs = shieldedSpendCount > 0 || joinSplitCount > 0;
  const hasShieldedOutputs = shieldedOutputCount > 0 || joinSplitCount > 0;
  
  let type: 'transparent' | 'shielded' | 'mixed' = 'transparent';
  if (hasShieldedInputs && hasShieldedOutputs) {
    type = 'shielded';
  } else if (hasShieldedInputs || hasShieldedOutputs) {
    type = 'mixed';
  }
  
  // Calculate values
  const outputTotal = rpcTx.vout?.reduce((sum: number, output: any) => 
    sum + (output.value || 0), 0) || 0;
  
  const inputTotal = isCoinbase ? 0 : 
    rpcTx.vin?.reduce((sum: number, input: any) => sum + (input.value || 0), 0) || 0;
  
  const fee = Math.max(0, inputTotal - outputTotal - (rpcTx.valueBalance || 0));
  
  return {
    hash: rpcTx.txid,
    blockHeight,
    timestamp: blockTime * 1000, // Convert to milliseconds
    inputCount: isCoinbase ? 0 : (rpcTx.vin?.length || 0),
    outputCount: rpcTx.vout?.length || 0,
    value: outputTotal,
    fee,
    type,
    isCoinbase,
    size: rpcTx.size || 0,
  };
}
