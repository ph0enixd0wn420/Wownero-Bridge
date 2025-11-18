export interface Token {
  symbol: string;
  name: string;
  iconUrl: string;
  address?: string; // Optional for native/demo tokens
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface ConversionResponse {
  text: string;
  estimatedAmount?: string;
  estimatedFees?: string;
  groundingChunks?: {
    web?: {
      uri: string;
      title: string;
    };
  }[];
}

export type WalletProvider = 'CAKE' | 'STACK' | null;

export interface User {
  id: string;
  name: string;
  email?: string;
  walletProvider?: WalletProvider;
  walletAddress?: string;
  createdAt: number;
}

export interface Transaction {
  id: string;
  userId: string;
  timestamp: number;
  fromTokenSymbol: string;
  fromAmount: string;
  toTokenSymbol: string;
  estimatedToAmount: string;
  estimatedFees: string;
}

export enum Status {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}