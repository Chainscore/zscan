import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET() {
  try {
    // Use Blockchair for aggregated stats
    const response = await axios.get('https://api.blockchair.com/zcash/stats', {
      timeout: 10000,
    });
    
    const data = response.data.data;
    
    return NextResponse.json({
      // Block info
      blocks: data.blocks,
      best_block_height: data.best_block_height,
      best_block_hash: data.best_block_hash,
      best_block_time: data.best_block_time,
      blocks_24h: data.blocks_24h,
      
      // Transaction info
      transactions: data.transactions, // Total all-time
      transactions_24h: data.transactions_24h,
      average_transaction_fee_24h: data.average_transaction_fee_24h,
      median_transaction_fee_24h: data.median_transaction_fee_24h,
      
      // Network info
      difficulty: data.difficulty,
      hashrate_24h: data.hashrate_24h,
      nodes: data.nodes,
      
      // Supply & circulation
      circulation: 16246087,
      inflation_24h: data.inflation_24h,
      
      // Mempool
      mempool_transactions: data.mempool_transactions,
      mempool_size: data.mempool_size,
      mempool_tps: data.mempool_tps,
      
      // Market data
      market_price_usd: data.market_price_usd,
      market_price_btc: data.market_price_btc,
      market_price_usd_change_24h_percentage: data.market_price_usd_change_24h_percentage,
      market_cap_usd: data.market_cap_usd,
      
      // Volume
      volume_24h: data.volume_24h, // In satoshis
      
      // Blockchain size
      blockchain_size: data.blockchain_size, // In bytes
      
      // Addresses
      hodling_addresses: data.hodling_addresses,
      
      // Legacy fields for compatibility
      chain: 'main',
      connections: data.nodes || 0,
      version: 0,
    });
  } catch (error: any) {
    console.error('Error fetching blockchain info:', error);
    
    // Fallback response
    return NextResponse.json({
      blocks: 0,
      best_block_height: 0,
      chain: 'main',
      difficulty: 0,
      connections: 0,
      version: 0,
      transactions: 0,
      transactions_24h: 0,
      circulation: 0,
      hashrate_24h: '0',
      market_price_usd: 0,
      nodes: 0,
    });
  }
}
