import axios from 'axios';
import { GitHubRepo } from '../types';

const GITHUB_API = 'https://api.github.com';

interface GHSearchResult {
  total_count: number;
  items: Array<{
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    html_url: string;
    stargazers_count: number;
    forks_count: number;
    created_at: string;
    updated_at: string;
    pushed_at: string;
    language: string | null;
    topics: string[];
  }>;
}

export async function searchSolanaRepos(query: string = '', options: {
  sort?: 'stars' | 'updated' | 'created';
  order?: 'asc' | 'desc';
  perPage?: number;
  createdAfter?: string;
} = {}): Promise<GitHubRepo[]> {
  const { sort = 'updated', order = 'desc', perPage = 30, createdAfter } = options;
  
  let q = `solana ${query}`.trim();
  if (createdAfter) {
    q += ` created:>${createdAfter}`;
  }
  
  try {
    const response = await axios.get<GHSearchResult>(`${GITHUB_API}/search/repositories`, {
      params: {
        q,
        sort,
        order,
        per_page: perPage,
      },
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'SolanaNarrative/1.0',
      },
    });
    
    return response.data.items.map(repo => ({
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description || '',
      url: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      createdAt: new Date(repo.created_at),
      updatedAt: new Date(repo.updated_at),
      pushedAt: new Date(repo.pushed_at),
      language: repo.language || 'Unknown',
      topics: repo.topics || [],
    }));
  } catch (error) {
    console.error('GitHub search failed:', error);
    return [];
  }
}

export async function getTrendingRepos(): Promise<GitHubRepo[]> {
  // Get repos created in the last 14 days with stars
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
  const dateStr = twoWeeksAgo.toISOString().split('T')[0];
  
  return searchSolanaRepos('', {
    sort: 'stars',
    order: 'desc',
    perPage: 30,
    createdAfter: dateStr,
  });
}

export async function getRecentlyUpdatedRepos(): Promise<GitHubRepo[]> {
  return searchSolanaRepos('', {
    sort: 'updated',
    order: 'desc',
    perPage: 30,
  });
}

export async function collectGitHubSignals(): Promise<{
  trending: GitHubRepo[];
  recent: GitHubRepo[];
  byTopic: Record<string, GitHubRepo[]>;
}> {
  console.log('Collecting GitHub signals...');
  
  const topics = ['anchor', 'spl', 'token', 'nft', 'defi', 'ai-agent', 'blink'];
  const byTopic: Record<string, GitHubRepo[]> = {};
  
  // Get trending new repos
  const trending = await getTrendingRepos();
  console.log(`Found ${trending.length} trending Solana repos`);
  
  await new Promise(r => setTimeout(r, 1000)); // Rate limit
  
  // Get recently updated
  const recent = await getRecentlyUpdatedRepos();
  console.log(`Found ${recent.length} recently updated repos`);
  
  // Search by topic
  for (const topic of topics) {
    await new Promise(r => setTimeout(r, 1000)); // Rate limit
    const repos = await searchSolanaRepos(topic, { perPage: 10 });
    byTopic[topic] = repos;
  }
  
  return { trending, recent, byTopic };
}

export function analyzeRepoTrends(repos: GitHubRepo[]): {
  hotLanguages: Record<string, number>;
  commonTopics: Record<string, number>;
  newProjectRate: number;
} {
  const hotLanguages: Record<string, number> = {};
  const commonTopics: Record<string, number> = {};
  let newInLastWeek = 0;
  
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  for (const repo of repos) {
    // Count languages
    hotLanguages[repo.language] = (hotLanguages[repo.language] || 0) + 1;
    
    // Count topics
    for (const topic of repo.topics) {
      commonTopics[topic] = (commonTopics[topic] || 0) + 1;
    }
    
    // Count new repos
    if (repo.createdAt > oneWeekAgo) {
      newInLastWeek++;
    }
  }
  
  return {
    hotLanguages,
    commonTopics,
    newProjectRate: newInLastWeek / repos.length,
  };
}
