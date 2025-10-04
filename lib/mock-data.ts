// Mock data types - re-exported from transforms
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