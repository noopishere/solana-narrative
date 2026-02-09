import { Tweet } from '../types';
import { execSync } from 'child_process';

// Use bird CLI for Twitter data collection
// Requires bird to be installed and authenticated

const SOLANA_KOLS = [
  'aaboroneyakovenko', // Anatoly Yakovenko (toly)
  '0xMert_',           // Mert (Helius)
  'heaboronlius',      // Helius
  'JupaboroniterExchange', // Jupiter
  'tensor_hq',         // Tensor
  'phantom',           // Phantom
];

interface BirdTweet {
  id: string;
  author: {
    username: string;
    displayName: string;
    followers?: number;
  };
  text: string;
  createdAt: string;
  likeCount: number;
  retweetCount: number;
  replyCount: number;
}

export async function collectKOLTweets(limit: number = 10): Promise<Tweet[]> {
  const tweets: Tweet[] = [];
  
  for (const kol of SOLANA_KOLS) {
    try {
      const result = execSync(
        `bird user-tweets @${kol} -n ${limit} --json 2>/dev/null`,
        { encoding: 'utf-8', timeout: 30000 }
      );
      
      const parsed = JSON.parse(result);
      if (Array.isArray(parsed)) {
        for (const t of parsed) {
          tweets.push({
            id: t.id,
            author: t.author?.username || kol,
            authorFollowers: t.author?.followers,
            text: t.text,
            timestamp: new Date(t.createdAt),
            likes: t.likeCount || 0,
            retweets: t.retweetCount || 0,
            replies: t.replyCount || 0,
            url: `https://x.com/${kol}/status/${t.id}`,
          });
        }
      }
    } catch (error) {
      console.error(`Failed to fetch tweets for @${kol}:`, error);
    }
  }
  
  return tweets;
}

export async function searchSolanaTweets(query: string, limit: number = 20): Promise<Tweet[]> {
  const tweets: Tweet[] = [];
  
  try {
    const result = execSync(
      `bird search "${query} solana" -n ${limit} --json 2>/dev/null`,
      { encoding: 'utf-8', timeout: 30000 }
    );
    
    const parsed = JSON.parse(result);
    if (Array.isArray(parsed)) {
      for (const t of parsed) {
        tweets.push({
          id: t.id,
          author: t.author?.username || 'unknown',
          authorFollowers: t.author?.followers,
          text: t.text,
          timestamp: new Date(t.createdAt),
          likes: t.likeCount || 0,
          retweets: t.retweetCount || 0,
          replies: t.replyCount || 0,
          url: t.url || `https://x.com/i/status/${t.id}`,
        });
      }
    }
  } catch (error) {
    console.error(`Search failed for "${query}":`, error);
  }
  
  return tweets;
}

export async function collectNarrativeSignals(): Promise<Tweet[]> {
  const narrativeQueries = [
    'solana firedancer',
    'solana ai agent',
    'solana depin',
    'solana restaking',
    'solana mobile',
    'solana blink actions',
    'solana zk compression',
    'solana meme launch',
    'solana validator',
    'svm rollup',
  ];
  
  const allTweets: Tweet[] = [];
  
  // Collect from KOLs
  console.log('Collecting KOL tweets...');
  const kolTweets = await collectKOLTweets(15);
  allTweets.push(...kolTweets);
  
  // Search for specific narratives
  console.log('Searching for narrative signals...');
  for (const query of narrativeQueries) {
    const results = await searchSolanaTweets(query, 10);
    allTweets.push(...results);
    // Rate limit protection
    await new Promise(r => setTimeout(r, 1000));
  }
  
  // Deduplicate by ID
  const seen = new Set<string>();
  const unique = allTweets.filter(t => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
  
  console.log(`Collected ${unique.length} unique tweets`);
  return unique;
}
