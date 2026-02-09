import { Narrative, BuildIdea } from './types';

// Pre-defined idea templates for each narrative category
// These are based on real gaps and opportunities in the Solana ecosystem

const IDEA_TEMPLATES: Record<string, BuildIdea[]> = {
  'ai-agents': [
    {
      title: 'Agent Reputation Protocol',
      description: 'On-chain reputation system for AI agents based on their trading performance, prediction accuracy, and interaction history.',
      problemSolved: 'No way to verify agent capabilities before delegating tasks or funds',
      targetUsers: 'Users who want to delegate to AI agents, agent developers',
      techStack: ['Anchor', 'TypeScript', 'Oracle integration'],
      complexity: 'high',
      narrativeId: 'ai-agents',
    },
    {
      title: 'Agent Wallet Permissions',
      description: 'Smart contract framework for granular permissions - let agents spend up to X tokens, only interact with Y protocols, with time locks.',
      problemSolved: 'Agents need full wallet access currently, which is risky',
      targetUsers: 'Anyone using AI agents for DeFi',
      techStack: ['Anchor', 'Session keys'],
      complexity: 'medium',
      narrativeId: 'ai-agents',
    },
    {
      title: 'Agent Analytics Dashboard',
      description: 'Track agent performance across the Solana ecosystem - what are agents doing, which ones are profitable, what strategies work.',
      problemSolved: 'No visibility into agent ecosystem activity',
      targetUsers: 'Researchers, traders, agent developers',
      techStack: ['Next.js', 'Helius', 'PostgreSQL'],
      complexity: 'medium',
      narrativeId: 'ai-agents',
    },
  ],
  'depin': [
    {
      title: 'DePIN Aggregator',
      description: 'Single interface to contribute resources (compute, storage, bandwidth) to multiple DePIN networks and optimize yield.',
      problemSolved: 'Fragmented DePIN ecosystem, hard to maximize returns',
      targetUsers: 'Resource providers, yield seekers',
      techStack: ['Rust', 'React', 'Multiple protocol integrations'],
      complexity: 'high',
      narrativeId: 'depin',
    },
    {
      title: 'DePIN Verification Layer',
      description: 'ZK-based proof system for verifying DePIN contributions without revealing sensitive data.',
      problemSolved: 'DePIN networks struggle with proof of contribution',
      targetUsers: 'DePIN protocols, validators',
      techStack: ['ZK circuits', 'Anchor'],
      complexity: 'high',
      narrativeId: 'depin',
    },
  ],
  'restaking': [
    {
      title: 'Restaking Yield Optimizer',
      description: 'Automatically allocate restaked assets across validators and protocols for optimal risk-adjusted yield.',
      problemSolved: 'Manual restaking allocation is suboptimal',
      targetUsers: 'SOL stakers, yield farmers',
      techStack: ['Anchor', 'Jupiter', 'Jito'],
      complexity: 'high',
      narrativeId: 'restaking',
    },
    {
      title: 'Restaking Risk Dashboard',
      description: 'Monitor slashing risks, validator health, and correlation across restaking positions.',
      problemSolved: 'Restaking adds layers of risk that are hard to track',
      targetUsers: 'Restakers, risk managers',
      techStack: ['Next.js', 'Helius', 'Analytics'],
      complexity: 'medium',
      narrativeId: 'restaking',
    },
  ],
  'blinks': [
    {
      title: 'Blink Builder Studio',
      description: 'No-code tool to create and deploy Solana Actions/Blinks with templates for common use cases (tips, payments, NFT mints).',
      problemSolved: 'Creating blinks requires developer knowledge',
      targetUsers: 'Creators, merchants, communities',
      techStack: ['Next.js', 'Solana Actions SDK'],
      complexity: 'medium',
      narrativeId: 'blinks',
    },
    {
      title: 'Blink Analytics',
      description: 'Track blink performance - impressions, conversions, revenue across platforms where blinks are embedded.',
      problemSolved: 'No way to measure blink effectiveness',
      targetUsers: 'Blink creators, marketers',
      techStack: ['Analytics backend', 'Dashboard'],
      complexity: 'low',
      narrativeId: 'blinks',
    },
  ],
  'memecoins': [
    {
      title: 'Memecoin Scanner',
      description: 'Real-time scanner for new token launches with rug-pull detection, liquidity analysis, and holder distribution.',
      problemSolved: 'Hard to find good launches, easy to get rugged',
      targetUsers: 'Memecoin traders',
      techStack: ['TypeScript', 'Helius', 'WebSockets'],
      complexity: 'medium',
      narrativeId: 'memecoins',
    },
    {
      title: 'Fair Launch Platform',
      description: 'Alternative to pump.fun with better tokenomics - vesting schedules, anti-snipe mechanisms, community governance.',
      problemSolved: 'Current launches favor insiders and snipers',
      targetUsers: 'Token creators, communities',
      techStack: ['Anchor', 'React', 'Bonding curves'],
      complexity: 'high',
      narrativeId: 'memecoins',
    },
  ],
  'zk': [
    {
      title: 'ZK Identity for Solana',
      description: 'Privacy-preserving identity verification - prove you\'re over 18, US citizen, etc. without revealing actual data.',
      problemSolved: 'DeFi needs compliance without sacrificing privacy',
      targetUsers: 'DeFi protocols, users wanting privacy',
      techStack: ['ZK proofs', 'Light Protocol', 'Identity providers'],
      complexity: 'high',
      narrativeId: 'zk',
    },
  ],
  'payments': [
    {
      title: 'Solana Pay Widget',
      description: 'Embeddable payment widget for any website - like Stripe but for USDC on Solana.',
      problemSolved: 'Hard to accept Solana payments without custom integration',
      targetUsers: 'Merchants, e-commerce sites',
      techStack: ['JavaScript SDK', 'Solana Pay'],
      complexity: 'medium',
      narrativeId: 'payments',
    },
    {
      title: 'Recurring Payments Protocol',
      description: 'On-chain subscriptions - users approve recurring USDC transfers, merchants can pull payments on schedule.',
      problemSolved: 'No native subscription support on Solana',
      targetUsers: 'SaaS companies, subscription services',
      techStack: ['Anchor', 'Clockwork/automation'],
      complexity: 'medium',
      narrativeId: 'payments',
    },
  ],
  'mobile': [
    {
      title: 'Mobile Wallet SDK',
      description: 'Drop-in SDK for mobile apps to integrate Solana - auth, transactions, NFTs in a few lines of code.',
      problemSolved: 'Mobile Solana integration is complex',
      targetUsers: 'Mobile app developers',
      techStack: ['Swift', 'Kotlin', 'React Native'],
      complexity: 'high',
      narrativeId: 'mobile',
    },
  ],
  'firedancer': [
    {
      title: 'Validator Comparison Dashboard',
      description: 'Compare validator clients (Agave vs Firedancer) performance, uptime, and economics in real-time.',
      problemSolved: 'Hard to decide which client to run',
      targetUsers: 'Validators, stakers',
      techStack: ['Metrics collection', 'Dashboard'],
      complexity: 'medium',
      narrativeId: 'firedancer',
    },
  ],
  'gaming': [
    {
      title: 'On-Chain Game State SDK',
      description: 'Framework for storing game state on Solana with compression - makes fully on-chain games economically viable.',
      problemSolved: 'On-chain games are expensive',
      targetUsers: 'Game developers',
      techStack: ['Anchor', 'ZK Compression', 'Unity/Godot SDK'],
      complexity: 'high',
      narrativeId: 'gaming',
    },
  ],
};

export function generateBuildIdeas(narratives: Narrative[]): BuildIdea[] {
  const ideas: BuildIdea[] = [];
  
  for (const narrative of narratives) {
    const templateIdeas = IDEA_TEMPLATES[narrative.id] || [];
    
    // Add ideas based on confidence and momentum
    const numIdeas = narrative.confidence > 70 ? 3 : 
                     narrative.confidence > 40 ? 2 : 1;
    
    for (const idea of templateIdeas.slice(0, numIdeas)) {
      ideas.push({
        ...idea,
        narrativeId: narrative.id,
      });
    }
  }
  
  return ideas;
}

export function rankIdeas(ideas: BuildIdea[], narratives: Narrative[]): BuildIdea[] {
  const narrativeScores = new Map(
    narratives.map(n => [n.id, n.confidence])
  );
  
  return ideas.sort((a, b) => {
    const scoreA = narrativeScores.get(a.narrativeId) || 0;
    const scoreB = narrativeScores.get(b.narrativeId) || 0;
    
    // Higher narrative confidence = higher ranked idea
    // Lower complexity = higher ranked (easier to build)
    const complexityWeight = { low: 30, medium: 15, high: 0 };
    
    const totalA = scoreA + complexityWeight[a.complexity];
    const totalB = scoreB + complexityWeight[b.complexity];
    
    return totalB - totalA;
  });
}
