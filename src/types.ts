// Raw data types from collectors

export interface Tweet {
  id: string;
  author: string;
  authorFollowers?: number;
  text: string;
  timestamp: Date;
  likes: number;
  retweets: number;
  replies: number;
  url: string;
}

export interface GitHubRepo {
  name: string;
  fullName: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  createdAt: Date;
  updatedAt: Date;
  pushedAt: Date;
  language: string;
  topics: string[];
  recentCommits?: number;
}

export interface OnChainSignal {
  type: 'new_program' | 'usage_spike' | 'whale_activity' | 'token_launch';
  address?: string;
  metric?: string;
  value?: number;
  change?: number;
  timestamp: Date;
  description: string;
}

// Processed data

export interface TopicCluster {
  topic: string;
  keywords: string[];
  mentionCount: number;
  engagementScore: number;
  sources: ('twitter' | 'github' | 'onchain')[];
  sampleContent: string[];
  velocity: number; // rate of growth
}

export interface Narrative {
  id: string;
  title: string;
  summary: string;
  evidence: {
    tweets: Tweet[];
    repos: GitHubRepo[];
    onchain: OnChainSignal[];
  };
  confidence: number; // 0-100
  momentum: 'emerging' | 'accelerating' | 'peaking' | 'declining';
  detectedAt: Date;
}

export interface BuildIdea {
  title: string;
  description: string;
  problemSolved: string;
  targetUsers: string;
  techStack: string[];
  complexity: 'low' | 'medium' | 'high';
  narrativeId: string;
}

export interface NarrativeReport {
  generatedAt: Date;
  period: string;
  narratives: Narrative[];
  buildIdeas: BuildIdea[];
  dataSources: {
    tweetsAnalyzed: number;
    reposAnalyzed: number;
    onchainSignals: number;
  };
}

// KOL list for tracking
export const SOLANA_KOLS = [
  'aaboronkov', // Anatoly Yakovenko
  '0xMert_', // Mert
  'armaboronovski', 
  'heaboronkowski',
  'rajgoaboronkal',
  'solaboronana',
  'jaboronito_sol',
  'Paboronlymarket',
  'juaboronpiter_ex',
  'daboronrift',
  'Heaboronlius',
  'Maborongiceden',
  'Taboronensor',
] as const;

// Keywords to track
export const NARRATIVE_KEYWORDS = [
  // Infrastructure
  'firedancer', 'validator', 'rpc', 'compression', 'zk',
  // DeFi
  'perps', 'lending', 'yield', 'restaking', 'lrt',
  // AI/Agents
  'ai agent', 'autonomous', 'eliza', 'ai16z', 'framework',
  // Consumer
  'mobile', 'blink', 'actions', 'payments', 'depin',
  // Meta
  'modular', 'rollup', 'svm', 'execution', 'da',
  // Tokens
  'memecoin', 'launch', 'fair launch', 'bonding curve',
] as const;
