import { Tweet, GitHubRepo, OnChainSignal, TopicCluster, Narrative } from './types';

// Narrative patterns we're looking for
const NARRATIVE_PATTERNS = [
  {
    id: 'ai-agents',
    keywords: ['ai agent', 'autonomous', 'eliza', 'ai16z', 'virtuals', 'framework', 'llm', 'agent framework'],
    category: 'AI/Agents',
  },
  {
    id: 'depin',
    keywords: ['depin', 'physical infrastructure', 'iot', 'helium', 'hivemapper', 'render', 'io.net'],
    category: 'DePIN',
  },
  {
    id: 'restaking',
    keywords: ['restaking', 'liquid restaking', 'lrt', 'eigenlayer', 'jito restaking', 'solayer'],
    category: 'DeFi/Restaking',
  },
  {
    id: 'mobile',
    keywords: ['solana mobile', 'saga', 'seeker', 'mobile dapp', 'sms', 'chapter 2'],
    category: 'Mobile',
  },
  {
    id: 'blinks',
    keywords: ['blink', 'actions', 'solana actions', 'dialect', 'unfurl', 'embedded'],
    category: 'UX/Blinks',
  },
  {
    id: 'memecoins',
    keywords: ['memecoin', 'pump.fun', 'fair launch', 'bonding curve', 'degen', 'launch'],
    category: 'Memecoins',
  },
  {
    id: 'zk',
    keywords: ['zk', 'zero knowledge', 'compression', 'light protocol', 'zk compression', 'proof'],
    category: 'Infrastructure/ZK',
  },
  {
    id: 'firedancer',
    keywords: ['firedancer', 'jump', 'validator client', 'frankendancer', 'performance'],
    category: 'Infrastructure',
  },
  {
    id: 'payments',
    keywords: ['payments', 'checkout', 'merchant', 'stripe', 'solana pay', 'usdc'],
    category: 'Payments',
  },
  {
    id: 'gaming',
    keywords: ['gaming', 'game', 'play to earn', 'star atlas', 'aurory', 'nft game'],
    category: 'Gaming',
  },
];

function countKeywordMatches(text: string, keywords: string[]): number {
  const lowerText = text.toLowerCase();
  let count = 0;
  for (const keyword of keywords) {
    if (lowerText.includes(keyword.toLowerCase())) {
      count++;
    }
  }
  return count;
}

function calculateEngagement(tweet: Tweet): number {
  // Weighted engagement score
  return tweet.likes * 1 + tweet.retweets * 3 + tweet.replies * 2;
}

export function analyzeTweets(tweets: Tweet[]): Map<string, TopicCluster> {
  const clusters = new Map<string, TopicCluster>();
  
  // Initialize clusters
  for (const pattern of NARRATIVE_PATTERNS) {
    clusters.set(pattern.id, {
      topic: pattern.category,
      keywords: pattern.keywords,
      mentionCount: 0,
      engagementScore: 0,
      sources: ['twitter'],
      sampleContent: [],
      velocity: 0,
    });
  }
  
  // Analyze each tweet
  for (const tweet of tweets) {
    for (const pattern of NARRATIVE_PATTERNS) {
      const matches = countKeywordMatches(tweet.text, pattern.keywords);
      if (matches > 0) {
        const cluster = clusters.get(pattern.id)!;
        cluster.mentionCount += matches;
        cluster.engagementScore += calculateEngagement(tweet);
        if (cluster.sampleContent.length < 5) {
          cluster.sampleContent.push(tweet.text.substring(0, 200));
        }
      }
    }
  }
  
  return clusters;
}

export function analyzeRepos(repos: GitHubRepo[]): Map<string, number> {
  const topicSignals = new Map<string, number>();
  
  for (const repo of repos) {
    const combined = `${repo.name} ${repo.description} ${repo.topics.join(' ')}`.toLowerCase();
    
    for (const pattern of NARRATIVE_PATTERNS) {
      const matches = countKeywordMatches(combined, pattern.keywords);
      if (matches > 0) {
        const current = topicSignals.get(pattern.id) || 0;
        topicSignals.set(pattern.id, current + (matches * repo.stars));
      }
    }
  }
  
  return topicSignals;
}

export function synthesizeNarratives(
  twitterClusters: Map<string, TopicCluster>,
  repoSignals: Map<string, number>,
  onchainSignals: OnChainSignal[],
  tweets: Tweet[],
  repos: GitHubRepo[]
): Narrative[] {
  const narratives: Narrative[] = [];
  
  // Score each potential narrative
  const scores: Array<{ id: string; score: number; pattern: typeof NARRATIVE_PATTERNS[0] }> = [];
  
  for (const pattern of NARRATIVE_PATTERNS) {
    const twitterCluster = twitterClusters.get(pattern.id);
    const repoScore = repoSignals.get(pattern.id) || 0;
    
    if (!twitterCluster) continue;
    
    // Combined score from multiple sources
    const score = 
      (twitterCluster.mentionCount * 10) +
      (twitterCluster.engagementScore / 100) +
      (repoScore / 10);
    
    if (score > 20) { // Threshold for being a real narrative
      scores.push({ id: pattern.id, score, pattern });
    }
  }
  
  // Sort by score and take top narratives
  scores.sort((a, b) => b.score - a.score);
  
  for (const { id, score, pattern } of scores.slice(0, 5)) {
    const cluster = twitterClusters.get(id)!;
    
    // Gather evidence
    const relevantTweets = tweets.filter(t => 
      countKeywordMatches(t.text, pattern.keywords) > 0
    ).slice(0, 5);
    
    const relevantRepos = repos.filter(r => 
      countKeywordMatches(`${r.name} ${r.description}`, pattern.keywords) > 0
    ).slice(0, 3);
    
    const relevantOnchain = onchainSignals.filter(s =>
      pattern.keywords.some(k => s.description.toLowerCase().includes(k))
    );
    
    // Determine momentum
    let momentum: Narrative['momentum'] = 'emerging';
    if (score > 100) momentum = 'accelerating';
    if (score > 200) momentum = 'peaking';
    
    narratives.push({
      id,
      title: pattern.category,
      summary: generateNarrativeSummary(pattern, cluster, relevantTweets),
      evidence: {
        tweets: relevantTweets,
        repos: relevantRepos,
        onchain: relevantOnchain,
      },
      confidence: Math.min(100, Math.round(score / 2)),
      momentum,
      detectedAt: new Date(),
    });
  }
  
  return narratives;
}

function generateNarrativeSummary(
  pattern: typeof NARRATIVE_PATTERNS[0],
  cluster: TopicCluster,
  tweets: Tweet[]
): string {
  const topAuthors = [...new Set(tweets.map(t => t.author))].slice(0, 3);
  const authorStr = topAuthors.length > 0 ? `Key voices: @${topAuthors.join(', @')}. ` : '';
  
  const summaries: Record<string, string> = {
    'ai-agents': `AI agents on Solana are seeing significant discussion. The narrative centers around autonomous agents that can interact with on-chain protocols. ${authorStr}`,
    'depin': `DePIN (Decentralized Physical Infrastructure) projects are gaining momentum. Focus on real-world infrastructure networks leveraging Solana. ${authorStr}`,
    'restaking': `Restaking and liquid restaking tokens (LRTs) are emerging on Solana, following the EigenLayer trend on Ethereum. ${authorStr}`,
    'mobile': `Solana Mobile continues to be a focus area, with discussions around the Seeker device and mobile-first dApps. ${authorStr}`,
    'blinks': `Solana Actions/Blinks are enabling new UX patterns - embedded transactions directly in social feeds and websites. ${authorStr}`,
    'memecoins': `Memecoin activity remains elevated, with pump.fun and similar launchpads driving significant volume. ${authorStr}`,
    'zk': `ZK compression and zero-knowledge tech on Solana is advancing, enabling cheaper state storage and privacy features. ${authorStr}`,
    'firedancer': `Firedancer, Jump Trading's Solana validator client, continues development promising major performance improvements. ${authorStr}`,
    'payments': `Solana payments infrastructure is maturing, with integrations into traditional payment rails and merchant adoption. ${authorStr}`,
    'gaming': `Gaming on Solana continues with several projects building fully on-chain games and gaming infrastructure. ${authorStr}`,
  };
  
  return summaries[pattern.id] || `${pattern.category} is seeing activity in the Solana ecosystem. ${authorStr}`;
}
