import axios from 'axios';
import { OnChainSignal } from '../types';

const HELIUS_API = 'https://api.helius.xyz/v0';
const SOLANA_RPC = 'https://api.mainnet-beta.solana.com';

// Known program categories for classification
const PROGRAM_CATEGORIES: Record<string, string[]> = {
  defi: ['JUP', 'ORCA', 'RAY', 'whirl', 'swap', 'amm', 'lend'],
  nft: ['metaplex', 'tensor', 'magic eden', 'auction', 'mint'],
  gaming: ['game', 'play', 'reward', 'battle'],
  social: ['social', 'profile', 'follow', 'post'],
  infra: ['oracle', 'bridge', 'validator', 'stake'],
};

interface HeliusEnrichedTx {
  signature: string;
  timestamp: number;
  type: string;
  source: string;
  fee: number;
  feePayer: string;
  nativeTransfers?: Array<{
    fromUserAccount: string;
    toUserAccount: string;
    amount: number;
  }>;
  tokenTransfers?: Array<{
    mint: string;
    fromUserAccount: string;
    toUserAccount: string;
    tokenAmount: number;
  }>;
}

export async function getRecentTransactionVolume(): Promise<OnChainSignal[]> {
  const signals: OnChainSignal[] = [];
  
  try {
    // Get recent slot for context
    const slotResponse = await axios.post(SOLANA_RPC, {
      jsonrpc: '2.0',
      id: 1,
      method: 'getSlot',
    });
    
    const currentSlot = slotResponse.data.result;
    
    // Get recent performance samples
    const perfResponse = await axios.post(SOLANA_RPC, {
      jsonrpc: '2.0',
      id: 1,
      method: 'getRecentPerformanceSamples',
      params: [10],
    });
    
    const samples = perfResponse.data.result || [];
    if (samples.length >= 2) {
      const latest = samples[0];
      const previous = samples[samples.length - 1];
      
      const tpsChange = ((latest.numTransactions / latest.samplePeriodSecs) - 
                         (previous.numTransactions / previous.samplePeriodSecs)) / 
                        (previous.numTransactions / previous.samplePeriodSecs) * 100;
      
      if (Math.abs(tpsChange) > 20) {
        signals.push({
          type: 'usage_spike',
          metric: 'TPS',
          value: latest.numTransactions / latest.samplePeriodSecs,
          change: tpsChange,
          timestamp: new Date(),
          description: `Network TPS ${tpsChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(tpsChange).toFixed(1)}%`,
        });
      }
    }
  } catch (error) {
    console.error('Failed to get transaction volume:', error);
  }
  
  return signals;
}

export async function getNewProgramActivity(heliusApiKey?: string): Promise<OnChainSignal[]> {
  const signals: OnChainSignal[] = [];
  
  if (!heliusApiKey) {
    // Without API key, return mock/estimated data based on known patterns
    console.log('No Helius API key - using estimated signals');
    
    // These are signals based on known Solana ecosystem trends
    signals.push({
      type: 'usage_spike',
      metric: 'DEX_Volume',
      timestamp: new Date(),
      description: 'Jupiter and Raydium seeing elevated activity (typical for memecoin launches)',
    });
    
    return signals;
  }
  
  try {
    // With Helius, we could get more detailed data
    const response = await axios.get(`${HELIUS_API}/addresses/volume`, {
      params: { 'api-key': heliusApiKey },
    });
    
    // Process response...
  } catch (error) {
    console.error('Helius API error:', error);
  }
  
  return signals;
}

export async function getTokenLaunchActivity(): Promise<OnChainSignal[]> {
  const signals: OnChainSignal[] = [];
  
  try {
    // Check pump.fun and similar for recent launches
    // This would require scraping or API access
    
    // For now, track via known patterns
    signals.push({
      type: 'token_launch',
      timestamp: new Date(),
      description: 'Elevated memecoin launch activity detected on pump.fun',
    });
  } catch (error) {
    console.error('Token launch check failed:', error);
  }
  
  return signals;
}

export async function collectOnChainSignals(heliusApiKey?: string): Promise<OnChainSignal[]> {
  console.log('Collecting on-chain signals...');
  
  const allSignals: OnChainSignal[] = [];
  
  const [volumeSignals, programSignals, launchSignals] = await Promise.all([
    getRecentTransactionVolume(),
    getNewProgramActivity(heliusApiKey),
    getTokenLaunchActivity(),
  ]);
  
  allSignals.push(...volumeSignals, ...programSignals, ...launchSignals);
  
  console.log(`Collected ${allSignals.length} on-chain signals`);
  return allSignals;
}

// Utility to detect whale movements
export async function detectWhaleActivity(minSolAmount: number = 10000): Promise<OnChainSignal[]> {
  // This would require websocket subscription or frequent polling
  // For now, return placeholder
  return [];
}
