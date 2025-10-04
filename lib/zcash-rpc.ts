// Zcash RPC client using GetBlock.io with caching and retry logic
import axios from 'axios';
import { rpcCache } from './cache';

const RPC_URL = process.env.ZCASH_RPC_URL || '';

// Sleep helper for retry delays
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Retry with random delay between 1-5 seconds
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // If it's a rate limit error (429) or network error, retry
      if (error.response?.status === 429 || error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
        if (attempt < maxRetries - 1) {
          // Random delay between 1-5 seconds
          const delay = 1000 + Math.random() * 4000;
          console.log(`Retry attempt ${attempt + 1}/${maxRetries} after ${Math.round(delay)}ms...`);
          await sleep(delay);
          continue;
        }
      }
      
      // If not a retryable error, throw immediately
      throw error;
    }
  }
  
  throw lastError;
}

export async function rpcCall(method: string, params: any[] = [], cacheTTL?: number): Promise<any> {
  // Create cache key
  const cacheKey = `${method}:${JSON.stringify(params)}`;
  
  // Check cache first
  if (cacheTTL) {
    const cached = rpcCache.get(cacheKey, cacheTTL);
    if (cached !== null) {
      console.log(`Cache hit for ${method}`);
      return cached;
    }
  }

  // Make RPC call with retry logic
  const result = await retryWithBackoff(async () => {
    const response = await axios.post(
      RPC_URL,
      {
        jsonrpc: '2.0',
        method,
        params,
        id: 1,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    if (response.data.error) {
      throw new Error(response.data.error.message);
    }

    return response.data.result;
  });
  
  // Only cache successful results
  if (cacheTTL && result !== null && result !== undefined) {
    rpcCache.set(cacheKey, result);
  }

  return result;
}

// Get current block height (cache for 30 seconds)
export async function getBlockCount(): Promise<number> {
  return await rpcCall('getblockcount', [], 30000);
}

// Get block hash by height (cache for 5 minutes - blocks don't change)
export async function getBlockHash(height: number): Promise<string> {
  return await rpcCall('getblockhash', [height], 300000);
}

// Get block by hash (cache for 5 minutes)
export async function getBlock(hash: string, verbosity: number = 2): Promise<any> {
  return await rpcCall('getblock', [hash, verbosity], 300000);
}

// Get blockchain info (cache for 1 minute)
export async function getBlockchainInfo(): Promise<any> {
  return await rpcCall('getblockchaininfo', [], 60000);
}

// Get raw transaction (cache for 5 minutes)
export async function getRawTransaction(txid: string, verbose: number = 1): Promise<any> {
  return await rpcCall('getrawtransaction', [txid, verbose], 300000);
}
