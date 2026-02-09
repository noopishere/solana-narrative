import * as fs from 'fs';
import * as path from 'path';
import { Tweet, GitHubRepo, OnChainSignal, NarrativeReport } from './types';
import { analyzeTweets, analyzeRepos, synthesizeNarratives } from './analyzer';
import { generateBuildIdeas, rankIdeas } from './generator';

const DATA_DIR = path.join(__dirname, '..', 'data');
const OUTPUT_DIR = path.join(__dirname, '..', 'output');

function loadLatestData(): {
  tweets: Tweet[];
  github: { trending: GitHubRepo[]; recent: GitHubRepo[]; byTopic: Record<string, GitHubRepo[]> };
  onchain: OnChainSignal[];
} {
  const files = fs.readdirSync(DATA_DIR);
  
  // Find latest files
  const tweetFile = files.filter(f => f.startsWith('tweets-')).sort().pop();
  const githubFile = files.filter(f => f.startsWith('github-')).sort().pop();
  const onchainFile = files.filter(f => f.startsWith('onchain-')).sort().pop();
  
  const tweets = tweetFile 
    ? JSON.parse(fs.readFileSync(path.join(DATA_DIR, tweetFile), 'utf-8'))
    : [];
  
  const github = githubFile
    ? JSON.parse(fs.readFileSync(path.join(DATA_DIR, githubFile), 'utf-8'))
    : { trending: [], recent: [], byTopic: {} };
  
  const onchain = onchainFile
    ? JSON.parse(fs.readFileSync(path.join(DATA_DIR, onchainFile), 'utf-8'))
    : [];
  
  return { tweets, github, onchain };
}

function generateMarkdownReport(report: NarrativeReport): string {
  let md = `# Solana Ecosystem Narrative Report\n\n`;
  md += `**Generated:** ${report.generatedAt.toISOString()}\n`;
  md += `**Period:** ${report.period}\n\n`;
  
  md += `## Data Sources\n\n`;
  md += `- Tweets analyzed: ${report.dataSources.tweetsAnalyzed}\n`;
  md += `- Repos analyzed: ${report.dataSources.reposAnalyzed}\n`;
  md += `- On-chain signals: ${report.dataSources.onchainSignals}\n\n`;
  
  md += `---\n\n`;
  md += `## Detected Narratives\n\n`;
  
  for (const narrative of report.narratives) {
    md += `### ${narrative.title}\n\n`;
    md += `**Confidence:** ${narrative.confidence}% | **Momentum:** ${narrative.momentum}\n\n`;
    md += `${narrative.summary}\n\n`;
    
    if (narrative.evidence.tweets.length > 0) {
      md += `**Key tweets:**\n`;
      for (const tweet of narrative.evidence.tweets.slice(0, 3)) {
        md += `- [@${tweet.author}](${tweet.url}): "${tweet.text.substring(0, 100)}..."\n`;
      }
      md += `\n`;
    }
    
    if (narrative.evidence.repos.length > 0) {
      md += `**Related repos:**\n`;
      for (const repo of narrative.evidence.repos) {
        md += `- [${repo.fullName}](${repo.url}) - ⭐ ${repo.stars}\n`;
      }
      md += `\n`;
    }
    
    md += `---\n\n`;
  }
  
  md += `## Build Ideas\n\n`;
  md += `Based on the detected narratives, here are actionable product ideas:\n\n`;
  
  for (let i = 0; i < report.buildIdeas.length; i++) {
    const idea = report.buildIdeas[i];
    const narrative = report.narratives.find(n => n.id === idea.narrativeId);
    
    md += `### ${i + 1}. ${idea.title}\n\n`;
    md += `**Narrative:** ${narrative?.title || idea.narrativeId}\n`;
    md += `**Complexity:** ${idea.complexity}\n\n`;
    md += `${idea.description}\n\n`;
    md += `**Problem solved:** ${idea.problemSolved}\n\n`;
    md += `**Target users:** ${idea.targetUsers}\n\n`;
    md += `**Tech stack:** ${idea.techStack.join(', ')}\n\n`;
    md += `---\n\n`;
  }
  
  return md;
}

async function main() {
  console.log('=== Generating Narrative Report ===\n');
  
  // Load data
  const { tweets, github, onchain } = loadLatestData();
  console.log(`Loaded: ${tweets.length} tweets, ${github.trending.length + github.recent.length} repos, ${onchain.length} on-chain signals`);
  
  // Analyze
  console.log('\nAnalyzing data...');
  const twitterClusters = analyzeTweets(tweets);
  const allRepos = [...github.trending, ...github.recent];
  const repoSignals = analyzeRepos(allRepos);
  
  // Synthesize narratives
  console.log('Synthesizing narratives...');
  const narratives = synthesizeNarratives(
    twitterClusters,
    repoSignals,
    onchain,
    tweets,
    allRepos
  );
  
  console.log(`Detected ${narratives.length} narratives`);
  
  // Generate ideas
  console.log('Generating build ideas...');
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
      tweetsAnalyzed: tweets.length,
      reposAnalyzed: allRepos.length,
      onchainSignals: onchain.length,
    },
  };
  
  // Save outputs
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  const timestamp = new Date().toISOString().split('T')[0];
  
  // JSON report
  fs.writeFileSync(
    path.join(OUTPUT_DIR, `report-${timestamp}.json`),
    JSON.stringify(report, null, 2)
  );
  
  // Markdown report
  const markdown = generateMarkdownReport(report);
  fs.writeFileSync(
    path.join(OUTPUT_DIR, `report-${timestamp}.md`),
    markdown
  );
  
  console.log(`\n✓ Report saved to ${OUTPUT_DIR}`);
  console.log(`  - report-${timestamp}.json`);
  console.log(`  - report-${timestamp}.md`);
  
  // Print summary
  console.log('\n=== Summary ===\n');
  console.log('Top Narratives:');
  for (const n of narratives.slice(0, 5)) {
    console.log(`  ${n.confidence}% - ${n.title} (${n.momentum})`);
  }
  
  console.log('\nTop Build Ideas:');
  for (const idea of ideas.slice(0, 5)) {
    console.log(`  - ${idea.title} [${idea.complexity}]`);
  }
}

main().catch(console.error);
