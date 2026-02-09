/**
 * Generate a narrative report from GitHub data only
 * (Twitter requires complex auth setup)
 */

import * as fs from 'fs';
import * as path from 'path';
import { GitHubRepo, Narrative, BuildIdea, NarrativeReport } from './types';
import { generateBuildIdeas, rankIdeas } from './generator';

const DATA_DIR = path.join(__dirname, '..', 'data');
const OUTPUT_DIR = path.join(__dirname, '..', 'output');

// Narrative patterns with keywords
const NARRATIVE_PATTERNS = [
  { id: 'ai-agents', category: 'AI/Agents', keywords: ['ai agent', 'autonomous', 'ai-agent', 'llm', 'agent'] },
  { id: 'payments', category: 'Payments', keywords: ['payment', 'pay', 'x402', 'checkout', 'usdc'] },
  { id: 'defi', category: 'DeFi', keywords: ['defi', 'swap', 'dex', 'amm', 'lending', 'perp'] },
  { id: 'infra', category: 'Infrastructure', keywords: ['rpc', 'validator', 'indexer', 'api', 'sdk'] },
  { id: 'tooling', category: 'Developer Tools', keywords: ['tool', 'cli', 'debug', 'reverse', 'analyzer'] },
  { id: 'wallet', category: 'Wallets', keywords: ['wallet', 'signer', 'key', 'account'] },
  { id: 'nft', category: 'NFT/Gaming', keywords: ['nft', 'metaplex', 'game', 'mint'] },
  { id: 'data', category: 'Data/Analytics', keywords: ['tracker', 'analytics', 'monitor', 'data'] },
];

function analyzeRepos(repos: GitHubRepo[]): Map<string, { score: number; repos: GitHubRepo[] }> {
  const results = new Map<string, { score: number; repos: GitHubRepo[] }>();
  
  for (const pattern of NARRATIVE_PATTERNS) {
    results.set(pattern.id, { score: 0, repos: [] });
  }
  
  for (const repo of repos) {
    const text = `${repo.name} ${repo.description} ${repo.topics.join(' ')}`.toLowerCase();
    
    for (const pattern of NARRATIVE_PATTERNS) {
      for (const keyword of pattern.keywords) {
        if (text.includes(keyword)) {
          const data = results.get(pattern.id)!;
          data.score += repo.stars + 1;
          if (!data.repos.find(r => r.fullName === repo.fullName)) {
            data.repos.push(repo);
          }
          break;
        }
      }
    }
  }
  
  return results;
}

function createNarratives(analysis: Map<string, { score: number; repos: GitHubRepo[] }>): Narrative[] {
  const narratives: Narrative[] = [];
  
  const sorted = Array.from(analysis.entries())
    .filter(([_, data]) => data.score > 0)
    .sort((a, b) => b[1].score - a[1].score);
  
  for (const [id, data] of sorted.slice(0, 5)) {
    const pattern = NARRATIVE_PATTERNS.find(p => p.id === id)!;
    
    const topRepos = data.repos.slice(0, 3);
    const repoList = topRepos.map(r => `${r.name} (⭐${r.stars})`).join(', ');
    
    narratives.push({
      id,
      title: pattern.category,
      summary: `${pattern.category} is seeing developer activity on Solana. Notable new repos: ${repoList}. This suggests builders are investing in this area.`,
      evidence: {
        tweets: [],
        repos: data.repos.slice(0, 5),
        onchain: [],
      },
      confidence: Math.min(100, Math.round(data.score / 2)),
      momentum: data.score > 50 ? 'accelerating' : 'emerging',
      detectedAt: new Date(),
    });
  }
  
  return narratives;
}

async function main() {
  console.log('=== Generating Narrative Report (GitHub-based) ===\n');
  
  // Load GitHub data
  const githubFile = fs.readdirSync(DATA_DIR).filter(f => f.startsWith('github-')).sort().pop();
  if (!githubFile) {
    console.error('No GitHub data found. Run npm start first.');
    process.exit(1);
  }
  
  const github = JSON.parse(fs.readFileSync(path.join(DATA_DIR, githubFile), 'utf-8'));
  const allRepos: GitHubRepo[] = [...github.trending, ...github.recent];
  
  console.log(`Loaded ${allRepos.length} repos from ${githubFile}`);
  
  // Analyze
  const analysis = analyzeRepos(allRepos);
  
  // Create narratives
  const narratives = createNarratives(analysis);
  console.log(`Detected ${narratives.length} narratives`);
  
  // Generate ideas
  let ideas = generateBuildIdeas(narratives);
  ideas = rankIdeas(ideas, narratives);
  console.log(`Generated ${ideas.length} build ideas`);
  
  // Create report
  const report: NarrativeReport = {
    generatedAt: new Date(),
    period: 'Last 14 days',
    narratives,
    buildIdeas: ideas,
    dataSources: {
      tweetsAnalyzed: 0,
      reposAnalyzed: allRepos.length,
      onchainSignals: 0,
    },
  };
  
  // Generate markdown
  let md = `# Solana Ecosystem Narrative Report\n\n`;
  md += `**Generated:** ${new Date().toISOString()}\n`;
  md += `**Data Source:** GitHub (${allRepos.length} repositories analyzed)\n\n`;
  md += `---\n\n`;
  
  md += `## Detected Narratives\n\n`;
  for (const n of narratives) {
    md += `### ${n.title}\n`;
    md += `**Confidence:** ${n.confidence}% | **Momentum:** ${n.momentum}\n\n`;
    md += `${n.summary}\n\n`;
    
    if (n.evidence.repos.length > 0) {
      md += `**Key repositories:**\n`;
      for (const repo of n.evidence.repos.slice(0, 3)) {
        md += `- [${repo.fullName}](${repo.url}) - ⭐ ${repo.stars} - ${repo.description?.substring(0, 80) || 'No description'}...\n`;
      }
      md += `\n`;
    }
    md += `---\n\n`;
  }
  
  md += `## Build Ideas\n\n`;
  md += `Based on detected narratives, here are actionable product ideas:\n\n`;
  
  for (let i = 0; i < ideas.length; i++) {
    const idea = ideas[i];
    const narrative = narratives.find(n => n.id === idea.narrativeId);
    
    md += `### ${i + 1}. ${idea.title}\n`;
    md += `**Related narrative:** ${narrative?.title || idea.narrativeId} | **Complexity:** ${idea.complexity}\n\n`;
    md += `${idea.description}\n\n`;
    md += `**Problem:** ${idea.problemSolved}\n\n`;
    md += `**Target users:** ${idea.targetUsers}\n\n`;
    md += `**Tech stack:** ${idea.techStack.join(', ')}\n\n`;
    md += `---\n\n`;
  }
  
  // Save outputs
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  const timestamp = new Date().toISOString().split('T')[0];
  fs.writeFileSync(path.join(OUTPUT_DIR, `report-${timestamp}.json`), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(OUTPUT_DIR, `report-${timestamp}.md`), md);
  
  console.log(`\n✓ Report saved to output/report-${timestamp}.md`);
  
  // Print summary
  console.log('\n=== Summary ===\n');
  console.log('Top Narratives:');
  for (const n of narratives) {
    console.log(`  ${n.confidence}% - ${n.title} (${n.momentum})`);
  }
  
  console.log('\nTop Build Ideas:');
  for (const idea of ideas.slice(0, 5)) {
    console.log(`  • ${idea.title} [${idea.complexity}]`);
  }
}

main().catch(console.error);
